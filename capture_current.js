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
  '--user-data-dir=' + path.resolve('.chrome-test-audit')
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
      // Set to 1440x900
      await sendCmd(ws, 'Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
      await sendCmd(ws, 'Page.navigate', { url: 'http://localhost:3000/app' });
      await wait(2500);

      // 1. Welcome
      const shot1 = await sendCmd(ws, 'Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(outDir, '16_current_welcome.png'), Buffer.from(shot1.data, 'base64'));
      console.log('Saved 16_current_welcome.png');

      // 2. Click Arbitration chip
      await sendCmd(ws, 'Runtime.evaluate', {
        expression: "Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Arbitration Agreement Form'))?.click()"
      });
      await wait(1500);

      const shot2 = await sendCmd(ws, 'Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(outDir, '17_current_chat.png'), Buffer.from(shot2.data, 'base64'));
      console.log('Saved 17_current_chat.png');

      // 3. Expand Steps
      await sendCmd(ws, 'Runtime.evaluate', {
        expression: "Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('FINISHED IN 5 STEPS'))?.click()"
      });
      await wait(1000);

      const shot3 = await sendCmd(ws, 'Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(outDir, '18_current_steps_expanded.png'), Buffer.from(shot3.data, 'base64'));
      console.log('Saved 18_current_steps_expanded.png');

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
