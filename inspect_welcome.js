const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'C:\\Users\\derej\\.gemini\\antigravity\\brain\\45b6011f-da0f-41a8-b807-b58071498676\\responsive_audit';

const chrome = spawn(chromePath, [
  '--headless=new',
  '--remote-debugging-port=9222',
  '--no-first-run',
  '--no-default-browser-check',
  '--user-data-dir=' + path.resolve('.chrome-test-welcome-inspect')
]);

function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

function sendCmd(ws, method, params = {}) {
  return new Promise((resolve) => {
    const id = Math.floor(Math.random() * 1000000);
    const handler = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id === id) {
        ws.removeEventListener('message', handler);
        resolve(msg.result);
      }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function getWsUrl() {
  for (let i = 0; i < 20; i++) {
    try {
      const tabs = await new Promise((resolve, reject) => {
        http.get('http://localhost:9222/json', (res) => {
          let raw = '';
          res.on('data', chunk => raw += chunk);
          res.on('end', () => resolve(JSON.parse(raw)));
        }).on('error', reject);
      });
      const page = tabs.find(t => t.type === 'page');
      if (page && page.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch (e) {
      await wait(500);
    }
  }
  throw new Error('Failed to connect to Chrome debugger');
}

async function main() {
  await wait(1500);
  const wsUrl = await getWsUrl();
  const ws = new WebSocket(wsUrl);

  ws.addEventListener('open', async () => {
    try {
      await sendCmd(ws, 'Page.enable');
      await sendCmd(ws, 'Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
      await sendCmd(ws, 'Page.navigate', { url: 'http://localhost:3000/app' });
      await wait(2000);

      // Capture full viewport
      const shot = await sendCmd(ws, 'Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(outDir, '22_welcome_inspect.png'), Buffer.from(shot.data, 'base64'));
      console.log('Saved 22_welcome_inspect.png');

      // Also get bounding rects and computed styles
      const evalResult = await sendCmd(ws, 'Runtime.evaluate', {
        expression: `
          (() => {
            const h1 = document.querySelector('h1');
            const textarea = document.querySelector('textarea');
            const inputContainer = textarea?.closest('div.relative');
            const chips = Array.from(document.querySelectorAll('button')).filter(b => b.className.includes('rounded-full') && !b.getAttribute('aria-label'));
            return {
              h1Text: h1?.innerText,
              h1FontSize: h1 ? window.getComputedStyle(h1).fontSize : null,
              inputWidth: inputContainer ? inputContainer.getBoundingClientRect().width : null,
              inputHeight: inputContainer ? inputContainer.getBoundingClientRect().height : null,
              inputBg: inputContainer ? window.getComputedStyle(inputContainer).backgroundColor : null,
              chipsCount: chips.length,
              chipsLabels: chips.map(c => c.innerText)
            };
          })()
        `,
        returnByValue: true
      });
      console.log('DOM metrics:', JSON.stringify(evalResult.result.value, null, 2));

    } catch (err) {
      console.error(err);
    } finally {
      ws.close();
      chrome.kill();
      process.exit(0);
    }
  });
}

main().catch(e => { console.error(e); chrome.kill(); process.exit(1); });
