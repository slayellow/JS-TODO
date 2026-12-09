// Dev-only self-test: drives the spike with synthetic IME input over CDP.
// It checks the plumbing and the verdict code. Real Korean IME behaviour needs a person.
const fs = require('node:fs');
const path = require('node:path');

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

module.exports = async function selftest({ win, widget, openFromTray }, outDir) {
  const cdp = (wc) => {
    wc.debugger.attach('1.3');
    return (method, params = {}) => wc.debugger.sendCommand(method, params);
  };
  const M = cdp(win.webContents);
  const W = cdp(widget.webContents);
  for (const s of [M, W]) await s('Emulation.setFocusEmulationEnabled', { enabled: true });
  const js = (wc, code) => wc.executeJavaScript(code, true);
  const page = (code) => js(win.webContents, code);
  const key = (s, type, vk, code, k, text) =>
    s('Input.dispatchKeyEvent', { type, windowsVirtualKeyCode: vk, code, key: k, ...(text && { text, unmodifiedText: text }) });
  const commit = (s, text) => s('Input.insertText', { text });
  const compose = (s, text) => s('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length });
  const typeKo = async (s, committed, composing) => {
    if (committed) await commit(s, committed);
    if (composing) await compose(s, composing);
  };
  // Microsoft Korean IME order for one press: Process(229) keydown, commit, then the real Enter keydown.
  const enter = async (s, composing) => {
    if (composing) {
      await key(s, 'rawKeyDown', 229, 'Enter', 'Process');
      await commit(s, composing);
    }
    await key(s, 'keyDown', 13, 'Enter', 'Enter', '\r');
    await key(s, 'keyUp', 13, 'Enter', 'Enter');
  };
  // Backspace while composing: the IME shrinks the syllable by one jamo.
  const backspace = async (s, after) => {
    await key(s, 'rawKeyDown', 229, 'Backspace', 'Process');
    await compose(s, after);
    await key(s, 'keyUp', 8, 'Backspace', 'Backspace');
  };
  const click = async (s, x, y) => {
    for (const type of ['mousePressed', 'mouseReleased']) await s('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  };
  const focusMain = (selector) => async () => {
    win.focus();
    await page(`document.querySelector(${JSON.stringify(selector)}).focus()`);
  };
  const focusWidget = async () => {
    widget.focus();
    await js(widget.webContents, 'document.querySelector("#cap").focus()');
  };
  // Tiptap moves focus on the next animation frame: wait for it, so no keystroke lands before.
  const focusEditor = async () => {
    win.focus();
    await page('spike.editor.commands.focus("end"); new Promise((r) => { requestAnimationFrame(r); setTimeout(r, 200); })');
  };
  const run = async (id, focus, act) => {
    await page(`spike.start(${JSON.stringify(id)})`);
    await focus();
    await act();
    await wait(450);
    return page('spike.check()');
  };
  // "한글", Backspace until "글" is gone, then "국" and the closing Space.
  const hanguk = async (s) => {
    await typeKo(s, '한', '글');
    for (const after of ['그', 'ㄱ', '']) await backspace(s, after);
    await compose(s, '국');
    await commit(s, '국 ');
  };
  const blurMain = () => page('window.dispatchEvent(new Event("blur"))'); // focus emulation hides the real one
  const lineOneEnd = async () => JSON.parse(await page('JSON.stringify(spike.editor.view.coordsAtPos(3))'));

  // The page's own startup ends with start(); it must not land in the middle of a test.
  while (!(await page('spike.summary().startsWith("빌드")'))) await wait(50);
  await page('spike.reset()');

  // Negative controls: broken outcomes the verdict must mark X, or ? when the test did not really run.
  const neg = {};
  neg.T1_double = await run('T1', focusMain('#cap'), async () => {
    await typeKo(M, '문서 점');
    await enter(M);
    await wait(150);
    await typeKo(M, '검');
    await enter(M);
  });
  neg.T1_swallowed = await run('T1', focusMain('#cap'), async () => {
    await typeKo(M, '문서 점', '검');
    await key(M, 'rawKeyDown', 229, 'Enter', 'Process'); // the IME eats the first Enter
    await commit(M, '검');
    await wait(150);
    await enter(M); // so the user presses it again
  });
  neg.T1_leftover = await run('T1', focusMain('#cap'), async () => {
    await typeKo(M, '문서 점검');
    await enter(M);
    await typeKo(M, '검');
  });
  neg.T1_notComposing = await run('T1', focusMain('#cap'), async () => {
    await typeKo(M, '문서 점검');
    await enter(M);
  });
  neg.E1_moved = await run('E1', focusEditor, async () => {
    await typeKo(M, '첫 ');
    await enter(M);
    await typeKo(M, '줄둘째 줄');
  });
  neg.E2_outside = await run('E2', focusEditor, async () => {
    await typeKo(M, '할 일 하나');
    await enter(M);
    await wait(150);
    await enter(M);
    await typeKo(M, '할 일 둘');
  });
  neg.E3_unchanged = await run('E3', focusEditor, async () => {
    await typeKo(M, '한', '글');
    await commit(M, '글 ');
  });
  neg.E3_notComposing = await run('E3', focusEditor, async () => {
    await typeKo(M, '한글'); // committed, so the Backspace below deletes a whole syllable
    await key(M, 'rawKeyDown', 8, 'Backspace', 'Backspace');
    await key(M, 'keyUp', 8, 'Backspace', 'Backspace');
    await typeKo(M, '국 ');
  });
  neg.E4_notComposing = await run('E4', focusEditor, async () => {
    await typeKo(M, '마지', '막');
    await commit(M, '막 '); // a Space before the switch
    await wait(300);
    await blurMain();
  });
  neg.E4_leak = await run('E4', focusEditor, async () => {
    await typeKo(M, '마지', '막');
    await commit(M, '막');
    await blurMain();
    await focusWidget();
    await commit(W, '막'); // the IME commits the syllable again in the widget
    win.focus();
  });
  neg.E5_lost = await run('E5', focusEditor, async () => {
    await typeKo(M, '회', '의');
    await compose(M, ''); // the syllable is dropped instead of committed
    const r = await lineOneEnd();
    await click(M, r.right + 30, (r.top + r.bottom) / 2);
    await typeKo(M, ' 점검');
  });
  neg.E5_notComposing = await run('E5', focusEditor, async () => {
    await typeKo(M, '회', '의');
    await commit(M, '의 '); // a Space before the click
    await wait(300);
    const r = await lineOneEnd();
    await click(M, r.right + 30, (r.top + r.bottom) / 2);
    await typeKo(M, ' 점검 ');
  });
  await page('spike.start("T5"); spike.skip()');
  const skipped = (await page('spike.summary()')).includes('T5 S');

  await page('spike.reset()');
  const out = {};
  out.T1 = await run('T1', focusMain('#cap'), async () => {
    await typeKo(M, '문서 점', '검');
    await enter(M, '검');
  });
  out.T2 = await run('T2', focusWidget, async () => {
    await typeKo(W, '보고서 초', '안');
    await enter(W, '안');
  });
  out.T3 = await run('T3', focusMain('#cap'), async () => {
    await typeKo(M, '회의록 정', '리');
    await enter(M, '리');
  });
  out.E1 = await run('E1', focusEditor, async () => {
    await typeKo(M, '첫 ', '줄');
    await enter(M, '줄');
    await typeKo(M, '둘째 줄 ');
  });
  out.E2 = await run('E2', focusEditor, async () => {
    await typeKo(M, '할 일 하', '나');
    await enter(M, '나');
    await typeKo(M, '할 일 둘 ');
  });
  out.E3 = await run('E3', focusEditor, () => hanguk(M));
  out.E4 = await run('E4', focusEditor, async () => {
    await typeKo(M, '마지', '막');
    await commit(M, '막'); // Blink commits when the page loses focus, right before the blur
    await blurMain();
    widget.focus();
    await wait(200);
    win.focus();
  });
  out.E5 = await run('E5', focusEditor, async () => {
    await typeKo(M, '회', '의');
    await commit(M, '의'); // Chromium commits on mouse press, before the page sees mousedown
    const r = await lineOneEnd();
    await click(M, r.right + 30, (r.top + r.bottom) / 2);
    await typeKo(M, ' 점', '검');
    await commit(M, '검 ');
  });
  out.T4 = await run('T4', focusWidget, async () => {
    await typeKo(W, '일정 확', '인');
    await enter(W, '인');
  });
  out.T5 = await run(
    'T5',
    async () => {
      openFromTray();
      await wait(200);
    },
    async () => {
      await typeKo(M, '출장 신', '청');
      await enter(M, '청');
    },
  );
  out.B1 = await run('B1', focusMain('#plain'), async () => {
    await typeKo(M, '첫 ', '줄');
    await enter(M, '줄');
    await typeKo(M, '둘째 줄 ');
  });
  out.B2 = await run('B2', focusMain('#plain'), () => hanguk(M));
  // With every test done, [확인] must still record a repeat of the test on screen.
  await focusMain('#plain')();
  await hanguk(M);
  await wait(450);
  const again = await page('spike.check()');
  const empty = await page('spike.check()'); // an extra click with nothing typed records nothing

  // Crash path: a killed widget renderer must reach the summary without a restart.
  widget.webContents.forcefullyCrashRenderer();
  await wait(2000);
  const summary = await page('spike.summary()');

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'main.png'), (await win.webContents.capturePage()).toPNG());
  fs.writeFileSync(path.join(outDir, 'widget.png'), (await widget.webContents.capturePage()).toPNG());
  const pass =
    Object.values(out).every((r) => r?.ok === true && !r.got.includes('(')) && // no note on a clean pass
    Object.entries(neg).every(([k, r]) => (k.endsWith('_notComposing') ? r?.ok === null : r?.ok === false)) &&
    skipped &&
    again?.ok === true &&
    empty === null &&
    /\bB2 OO$/m.test(summary) &&
    summary.includes('DB O') &&
    /T1 순서: .*k13/.test(summary) &&
    summary.includes('renderer/widget');
  console.log('SELFTEST ' + JSON.stringify({ pass, out, neg, skipped, again, summary }, null, 1));
  return pass;
};
