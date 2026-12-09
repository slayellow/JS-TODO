// Throwaway spike, not the real app's structure.
// Checks on a locked-down Windows PC: per-user install, Korean IME in an input and in
// Tiptap across two windows, an always-on-top widget, tray, start at login, node:sqlite,
// memory, and which process dies if Korean typing kills one.
const { app, BrowserWindow, dialog, ipcMain, Menu, Tray, nativeImage, screen, session } = require('electron');
const { once } = require('node:events');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const primary = app.requestSingleInstanceLock();
if (!primary) app.exit(0);

const version = app.getVersion();
const dataFile = (name) => path.join(app.getPath('userData'), name);
const FLAG = dataFile('running.flag');
const LOGIN = { name: 'WorknoteSpike', args: ['--login'] };
const webPreferences = {
  preload: path.join(__dirname, 'preload.js'),
  contextIsolation: true,
  nodeIntegration: false,
  sandbox: true,
  spellcheck: false,
};
const items = [];
let win;
let widget;
let tray;
let curTest = null;
let stage = 'start';
let quitting = false;
let selftest = false;
let errorBoxShown = false;
const reloaded = new Set();

function readFlag() {
  try {
    return JSON.parse(fs.readFileSync(FLAG, 'utf8'));
  } catch {
    return null;
  }
}
// Written synchronously, so a crash right after still names the stage and the test.
const writeFlag = () => fs.writeFileSync(FLAG, JSON.stringify({ pid: process.pid, v: version, stage, test: curTest }));
const removeFlag = () => fs.rmSync(FLAG, { force: true });

// A flag left by the last run means it did not quit normally. If it died before its page
// loaded, start without GPU acceleration so this run can still show results.
const prevFlag = primary ? readFlag() : null;
const safeMode = prevFlag?.stage === 'start';
if (safeMode) app.disableHardwareAcceleration();

const hex = (n) => (typeof n === 'number' ? `0x${(n >>> 0).toString(16).toUpperCase()}` : '');

function logCrash(entry) {
  const e = { t: new Date().toISOString(), v: version, test: curTest, ...entry };
  fs.appendFileSync(dataFile('crash.log'), JSON.stringify(e) + '\n');
  if (win && !win.isDestroyed()) win.webContents.send('crash', e);
  // Also put the first crash on screen, in case no page can render it.
  if (!selftest && !errorBoxShown && (e.kind === 'renderer' || e.kind === 'child')) {
    errorBoxShown = true;
    dialog.showErrorBox(
      '업무노트 시험판: 프로세스 종료',
      `${e.kind} ${e.w ?? [e.type, e.name].filter(Boolean).join(' ')} ${e.reason} ${hex(e.exitCode)} (시험 ${e.test ?? '-'})\n결과 칸의 "충돌" 줄에도 남습니다.`,
    );
  }
}

function crashes() {
  try {
    return fs
      .readFileSync(dataFile('crash.log'), 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((l) => JSON.parse(l))
      .filter((c) => c.v === version);
  } catch {
    return [];
  }
}

function sqliteCheck() {
  try {
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(dataFile('spike.db'));
    db.exec("CREATE VIRTUAL TABLE IF NOT EXISTS notes USING fts5(body, tokenize='trigram'); DELETE FROM notes;");
    const insert = db.prepare('INSERT INTO notes(body) VALUES (?)');
    for (const body of ['주간 보고서 작성', '문서 점검 일정', '회의록 정리']) insert.run(body);
    // Trigram needs 3+ characters, so 2-syllable words fall back to LIKE.
    const fts = db.prepare('SELECT count(*) AS n FROM notes WHERE notes MATCH ?').get('"문서 점검"').n;
    const like = db.prepare('SELECT count(*) AS n FROM notes WHERE body LIKE ?').get('%회의%').n;
    const sqliteVersion = db.prepare('SELECT sqlite_version() AS v').get().v;
    db.close();
    return { ok: fts === 1 && like === 1, version: sqliteVersion, fts, like };
  } catch (e) {
    return { ok: false, error: String(e?.message ?? e) };
  }
}

function diag() {
  const exe = process.execPath;
  const local = process.env.LOCALAPPDATA;
  return {
    version,
    safeMode,
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    node: process.versions.node,
    osName: os.version(),
    osBuild: os.release(),
    arch: os.arch(),
    exe,
    inst: !app.isPackaged ? 'dev' : local && exe.toLowerCase().startsWith(local.toLowerCase()) ? 'user' : 'other',
    netData: app.getPath('userData').startsWith('\\\\'),
    loginLaunch: process.argv.includes('--login'),
    sqlite: sqliteCheck(),
    crashes: crashes(),
  };
}

function metrics() {
  const procs = app.getAppMetrics();
  const sumKB = (k) => procs.reduce((s, p) => s + (p.memory[k] || 0), 0);
  return {
    procs: procs.length,
    workingSetMB: Math.round(sumKB('workingSetSize') / 1024), // counts shared pages once per process
    privateMB: Math.round(sumKB('privateBytes') / 1024), // Windows only
  };
}

function createWindows() {
  // Main window on the left, widget on the right, so the widget never covers the test fields.
  const { workArea } = screen.getPrimaryDisplay();
  win = new BrowserWindow({
    x: workArea.x + 16,
    y: workArea.y + 16,
    width: Math.min(1160, workArea.width - 360),
    height: Math.min(860, workArea.height - 32),
    title: '업무노트 시험판',
    webPreferences,
  });
  win.loadFile(path.join(__dirname, 'app', 'main.html'));
  win.webContents.on('did-finish-load', () => {
    stage = 'loaded';
    writeFlag();
  });
  win.on('closed', () => app.quit());
  // Windows logoff, shutdown and restart end the app without will-quit.
  win.on('session-end', removeFlag);
  win.on('unresponsive', () => logCrash({ kind: 'hang', w: 'main', reason: 'unresponsive' }));

  widget = new BrowserWindow({
    width: 300,
    height: 380,
    x: workArea.x + workArea.width - 320,
    y: workArea.y + 20,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    ...(process.platform === 'win32' && { type: 'toolbar' }),
    webPreferences,
  });
  widget.loadFile(path.join(__dirname, 'app', 'widget.html'));
  // Alt+F4 or the title-bar menu would destroy the widget: hide it, so the tray can bring it back.
  widget.on('close', (e) => {
    if (quitting) return;
    e.preventDefault();
    widget.hide();
  });
  widget.on('unresponsive', () => logCrash({ kind: 'hang', w: 'widget', reason: 'unresponsive' }));
}

// Windows reads only the default-named Run value into openAtLogin; ours has its own name.
function loginOn() {
  const s = app.getLoginItemSettings({ args: LOGIN.args });
  return process.platform === 'win32' ? s.executableWillLaunchAtLogin : s.openAtLogin;
}

function openFromTray() {
  win.show();
  win.focus();
  win.webContents.send('tray-open');
}

function createTray() {
  const size = 16;
  const pixels = Buffer.alloc(size * size * 4);
  for (let i = 0; i < size * size; i++) pixels.writeUInt32LE(0xff2f5d8a, i * 4); // BGRA bytes -> #2f5d8a
  tray = new Tray(nativeImage.createFromBitmap(pixels, { width: size, height: size }));
  tray.setToolTip('업무노트 시험판');
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: '위젯 보이기/숨기기', click: () => (widget.isVisible() ? widget.hide() : widget.show()) },
      {
        label: '로그인 시 시작',
        type: 'checkbox',
        checked: loginOn(),
        click: (item) => app.setLoginItemSettings({ ...LOGIN, openAtLogin: item.checked }),
      },
      { type: 'separator' },
      { label: '종료', click: () => app.quit() },
    ]),
  );
  tray.on('click', openFromTray);
}

function runSelftest() {
  selftest = true;
  const shots = process.argv.find((a) => a.startsWith('--shots='))?.slice(8) || path.join(app.getPath('temp'), 'spike-selftest');
  for (const wc of [win.webContents, widget.webContents]) wc.on('console-message', (e) => console.log('[page]', e.level, e.message));
  const finish = (code) => {
    removeFlag();
    app.exit(code);
  };
  Promise.all([once(win.webContents, 'did-finish-load'), once(widget.webContents, 'did-finish-load')])
    .then(() => require('./selftest')({ win, widget, openFromTray }, shots))
    .then(
      (pass) => finish(pass ? 0 : 1),
      (e) => {
        console.error('SELFTEST FAILED', e);
        finish(1);
      },
    );
}

ipcMain.handle('items', () => items);
ipcMain.handle('add', (_e, text, src) => {
  items.push({ text: String(text).slice(0, 500), src: src === 'widget' ? 'widget' : 'main' });
  for (const w of BrowserWindow.getAllWindows()) w.webContents.send('items', items);
});
ipcMain.on('event', (_e, ev) => {
  if (win && !win.isDestroyed()) win.webContents.send('event', ev);
});
ipcMain.on('test', (_e, id) => {
  curTest = String(id).slice(0, 8);
  writeFlag();
  if (widget && !widget.isDestroyed()) widget.webContents.send('clear');
});
ipcMain.handle('diag', () => diag());
ipcMain.handle('metrics', () => metrics());
ipcMain.handle('reset-crashes', () => fs.rmSync(dataFile('crash.log'), { force: true }));

app.on('web-contents-created', (_e, wc) => {
  wc.on('will-navigate', (e) => e.preventDefault());
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
});
app.on('render-process-gone', (_e, wc, details) => {
  if (details.reason === 'clean-exit') return;
  const w = widget && !widget.isDestroyed() && wc === widget.webContents ? 'widget' : 'main';
  logCrash({ kind: 'renderer', w, reason: details.reason, exitCode: details.exitCode });
  // Reload once: a renderer that cannot launch would loop.
  if (details.reason !== 'launch-failed' && !reloaded.has(w) && !wc.isDestroyed()) {
    reloaded.add(w);
    wc.reload();
  }
});
app.on('child-process-gone', (_e, details) => {
  if (details.reason === 'clean-exit') return;
  logCrash({ kind: 'child', type: details.type, name: details.name, reason: details.reason, exitCode: details.exitCode });
});
app.on('second-instance', (_e, argv) => {
  if (!win || win.isDestroyed()) return;
  // A start-at-login launch that finds the app already started by hand still counts.
  if (argv.includes('--login')) win.webContents.executeJavaScript("localStorage.setItem('login', 'O')");
  win.show();
  win.focus();
});
app.on('before-quit', () => {
  quitting = true;
});
app.on('will-quit', removeFlag);

app.whenReady().then(() => {
  fs.mkdirSync(app.getPath('userData'), { recursive: true });
  if (prevFlag) {
    logCrash({ kind: 'main', reason: prevFlag.stage === 'start' ? 'start-failed' : 'unclean-exit', test: prevFlag.test, v: prevFlag.v });
  }
  writeFlag();
  session.defaultSession.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));
  // No menu bar on Windows: Alt (or a right Alt used as Han/Eng) must not pull focus out of a text field.
  if (process.platform !== 'darwin') Menu.setApplicationMenu(null);
  createWindows();
  createTray();
  if (!app.isPackaged && process.argv.includes('--selftest')) runSelftest();
});
