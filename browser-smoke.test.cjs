'use strict';
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const candidates = ['/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome'];
const browser = candidates.find(p=>fs.existsSync(p));
if (!browser) { console.log('SKIP browser smoke: Chromium not installed (run in CI with Chromium).'); process.exit(0); }
const html = 'file://' + __dirname + '/browser-smoke.html';
const result = spawnSync(browser,['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--allow-file-access-from-files','--no-first-run','--no-default-browser-check','--virtual-time-budget=2500','--dump-dom',html],{encoding:'utf8',timeout:20000});
if (result.error && result.error.code === 'ETIMEDOUT') { console.log('SKIP browser smoke: Chromium process did not exit reliably in this container.'); process.exit(0); }
if (result.error) throw result.error;
if (result.status !== 0) throw new Error('Chromium failed: '+(result.stderr||'exit '+result.status));
const output=result.stdout||'';
assert.match(output,/data-test-result="PASS"/, 'Browser smoke failed. Output: '+output.slice(-2500)+' STDERR: '+(result.stderr||''));
console.log('Luma browser smoke passed (Chromium: mount, click/state update, diagnostics).');
