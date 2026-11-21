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
  '--user-data-dir=' + path.resolve('.chrome-test-audit-full')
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

      // Select Foreign Investment
      await sendCmd(ws, 'Runtime.evaluate', {
        expression: "Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Foreign Investment Areas'))?.click()"
      });
      await wait(1500);

      // Collapse sidebar
      await sendCmd(ws, 'Runtime.evaluate', {
        expression: "document.querySelector('button[aria-label=\"Collapse sidebar\"]')?.click()"
      });
      await wait(1000);

      const shotCollapsed = await sendCmd(ws, 'Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(outDir, '19_sidebar_collapsed_exact.png'), Buffer.from(shotCollapsed.data, 'base64'));
      console.log('Saved 19_sidebar_collapsed_exact.png');

      // Click red PDF floating button
      await sendCmd(ws, 'Runtime.evaluate', {
        expression: "document.querySelector('button[aria-label=\"Open PDF Viewer\"]')?.click()"
      });
      await wait(1500);

      const shotPdf = await sendCmd(ws, 'Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(outDir, '20_pdf_split_exact.png'), Buffer.from(shotPdf.data, 'base64'));
      console.log('Saved 20_pdf_split_exact.png');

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
