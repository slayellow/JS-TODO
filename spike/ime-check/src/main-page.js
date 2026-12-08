// Throwaway spike runner: guided Korean IME checks with automatic verdicts.
import { Editor } from '@tiptap/core';
import { TaskItem, TaskList } from '@tiptap/extension-list';
import StarterKit from '@tiptap/starter-kit';
import { attachCapture, logIme } from './capture.js';

const $ = (id) => document.getElementById(id);
const api = window.api;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const para = (text) => ({ type: 'paragraph', content: text ? [{ type: 'text', text }] : [] });
const PARA = { type: 'doc', content: [para()] };
const TWO = { type: 'doc', content: [para('오늘'), para()] };
const TASK = {
  type: 'doc',
  content: [{ type: 'taskList', content: [{ type: 'taskItem', attrs: { checked: false }, content: [para()] }] }],
};

const ONE_ENTER =
  ' 마지막 글자까지 친 다음 스페이스나 방향키 없이 곧바로 Enter를 한 번만 누르세요. 아무 변화가 없어도 Enter를 더 누르지 말고 [확인].';
// The Space commits the last syllable, so the [확인] click cannot be what drops or doubles it.
const DONE = ' 다 쳤으면 스페이스를 한 번 누른 다음 [확인].';

// kind: capture = one quick-capture item from window `from`; enter = text plus exactly one Enter
// pressed while a syllable was composing; text = final text only.
// backspace: a Backspace must hit a composing syllable. commitBy: a syllable must still be
// composing at that event (main window blur, or a click).
const TESTS = [
  { id: 'T1', name: '빠른 추가', area: 'cap', kind: 'capture', from: 'main', want: '센서 점검',
    say: '빠른 추가 칸을 클릭하고 "센서 점검"을 치세요.' + ONE_ENTER },
  { id: 'T2', name: '위젯에서 추가', area: 'widget', kind: 'capture', from: 'widget', want: '보고서 초안',
    say: '오른쪽 위 위젯의 입력 칸을 클릭하고 "보고서 초안"을 치세요.' + ONE_ENTER + ' [확인]은 왼쪽 큰 창에 있습니다.' },
  { id: 'T3', name: '창 바꾼 뒤 추가', area: 'cap', kind: 'capture', from: 'main', want: '회의록 정리',
    say: '이번에는 왼쪽 큰 창의 빠른 추가 칸을 클릭하고 "회의록 정리"를 치세요.' + ONE_ENTER },
  { id: 'E1', name: '편집기 Enter', area: 'editor', kind: 'enter', doc: PARA, want: ['첫 줄', '둘째 줄'],
    say: '편집기를 클릭하고 "첫 줄"을 친 뒤 스페이스 없이 곧바로 Enter, 이어서 "둘째 줄"을 치세요.' + DONE },
  { id: 'E2', name: '체크리스트 Enter', area: 'editor', kind: 'enter', doc: TASK, want: ['☐할 일 하나', '☐할 일 둘'],
    say: '편집기의 체크 상자 바로 오른쪽을 클릭하고 "할 일 하나"를 친 뒤 스페이스 없이 곧바로 Enter, 이어서 "할 일 둘"을 치세요.' + DONE },
  { id: 'E3', name: '편집기 Backspace', area: 'editor', kind: 'text', doc: PARA, want: ['한국'], backspace: true,
    say: '편집기를 클릭하고 "한글"을 치세요. 스페이스 없이 Backspace를 눌러 "글"만 다 지우고(보통 세 번), 이어서 "국"을 치세요.' + DONE },
  { id: 'E4', name: '입력 중 다른 창 클릭', area: 'editor', kind: 'text', doc: PARA, want: ['마지막'], commitBy: 'blur',
    say: '편집기를 클릭하고 "마지막"을 치세요. 스페이스 없이 곧바로 오른쪽 위 위젯의 파란 제목 줄을 클릭한 뒤, 왼쪽 큰 창의 [확인].' },
  { id: 'E5', name: '입력 중 같은 칸 클릭', area: 'editor', kind: 'text', doc: TWO, want: ['오늘 점검', '회의'], commitBy: 'mousedown',
    say: '편집기 둘째 줄(빈 줄)을 클릭하고 "회의"를 치세요. 스페이스 없이 곧바로 첫 줄 "오늘" 오른쪽 빈 곳을 클릭하고, 스페이스 한 번과 "점검"을 치세요.' + DONE },
  { id: 'T4', name: '위젯에서 다시 추가', area: 'widget', kind: 'capture', from: 'widget', want: '일정 확인',
    say: '위젯의 입력 칸을 다시 클릭하고 "일정 확인"을 치세요.' + ONE_ENTER },
  { id: 'T5', name: '트레이로 연 뒤 추가', area: 'cap', kind: 'capture', from: 'main', want: '출장 신청',
    say: '다른 프로그램 창을 한 번 클릭한 뒤, 작업 표시줄 오른쪽 트레이의 파란 네모 아이콘(안 보이면 ^ 안)을 클릭하세요. 칸을 누르지 말고 바로 "출장 신청"을 치세요.' + ONE_ENTER },
  { id: 'B1', name: '비교용 칸 Enter', area: 'plain', kind: 'enter', want: ['첫 줄', '둘째 줄'],
    say: '비교용 칸을 클릭하고 "첫 줄"을 친 뒤 스페이스 없이 곧바로 Enter, 이어서 "둘째 줄"을 치세요.' + DONE },
  { id: 'B2', name: '비교용 칸 Backspace', area: 'plain', kind: 'text', want: ['한국'], backspace: true,
    say: '비교용 칸을 클릭하고 "한글"을 치세요. 스페이스 없이 Backspace를 눌러 "글"만 다 지우고, 이어서 "국"을 치세요.' + DONE },
];

const OBS = [
  { id: 'install', label: '설치', q: '설치할 때 본 것', opts: ['경고 없음', 'SmartScreen 경고 뒤 실행', '관리자(UAC) 창', '설치 파일 막혀 zip'] },
  { id: 'wind', label: 'Win+D', q: 'Win+D 누른 뒤 위젯', opts: ['남음', '사라짐'] },
  { id: 'tray', label: '트레이', q: '트레이 아이콘(파란 네모)', opts: ['보임', '^ 안에 있음', '없음'] },
];

// trailingNode off: an empty paragraph after the checklist would catch clicks meant for the list.
const editor = new Editor({
  element: $('editor'),
  extensions: [StarterKit.configure({ trailingNode: false }), TaskList, TaskItem],
  content: PARA,
});
const load = (key) => JSON.parse(localStorage.getItem(key) || '{}');
let results = load('results'); // id -> { tries: 'XO?', last, fail }
let obs = load('obs');
let items = [];
let crashList = [];
const fields = {}; // last reported quick-capture field value per window
let cur = null;
let diagData = null;
let metricsData = null;

const save = () => {
  localStorage.setItem('results', JSON.stringify(results));
  localStorage.setItem('obs', JSON.stringify(obs));
};
const mark = (ok) => (ok === true ? 'O' : ok === false ? 'X' : '?');
const hex = (n) => (typeof n === 'number' ? `0x${(n >>> 0).toString(16).toUpperCase()}` : '');
const token = (c) => [c.kind, c.w, c.type, c.name, c.reason, hex(c.exitCode)].filter(Boolean).join('/') + `@${c.test ?? '-'}`;
// No O, X or skip yet ('?' only does not count), and not the test that was running when the app
// or one of its windows died.
const pending = (x) => !/[OXS]/.test(results[x.id]?.tries ?? '') && !crashList.some((c) => c.test === x.id && c.kind !== 'child');
const ENDED = ' 모든 시험을 마쳤습니다. 안내서 5번부터 이어서 하세요.';

function start(id) {
  const t = TESTS.find((x) => x.id === id);
  cur = { t, evs: [], start: items.length };
  api.test(id); // main also empties the widget's field
  fields.widget = '';
  $('cap').value = '';
  $('plain').replaceChildren();
  if (t.doc) editor.commands.setContent(t.doc);
  for (const a of document.querySelectorAll('.area')) a.classList.toggle('on', a.dataset.area === t.area);
  $('now-id').textContent = `${t.id} ${t.name}`;
  $('now-say').textContent = t.say;
  render();
}

// Text blocks in document order, trimmed. ☐ starts a checklist item, ↳ is a later paragraph inside one.
function texts() {
  const out = [];
  editor.state.doc.descendants((node, _pos, parent, index) => {
    if (!node.isTextblock) return;
    const prefix = parent.type.name === 'taskItem' ? (index === 0 ? '☐' : '↳') : '';
    out.push(prefix + node.textContent.trim());
  });
  while (out.length > 1 && out.at(-1) === '') out.pop();
  return out;
}

// Text the editor DOM shows, without the checkbox's hidden label (inside contenteditable=false).
function shown() {
  const walk = document.createTreeWalker(editor.view.dom, NodeFilter.SHOW_TEXT);
  let s = '';
  while (walk.nextNode()) if (!walk.currentNode.parentElement.closest('[contenteditable="false"]')) s += walk.currentNode.data;
  return s;
}

// Enter keydowns from one window, grouped into physical presses: one press can yield a 229
// keydown and a 13 keydown a few ms apart; two presses are at least ~100 ms apart.
function presses(evs, w) {
  const groups = [];
  for (const k of evs.filter((e) => e.type === 'keydown' && e.w === w && e.code !== 'Backspace')) {
    const g = groups.at(-1);
    if (g && k.t - g.at(-1).t < 80) g.push(k);
    else groups.push([k]);
  }
  return { count: groups.length, composing: groups.length === 1 && groups[0][0].comp };
}

function verdict(c) {
  const t = c.t;
  let ok;
  let got;
  let note = '';
  if (t.kind === 'capture') {
    const added = items.slice(c.start);
    const left = t.from === 'main' ? $('cap').value : (fields.widget ?? '');
    got = added.map((i) => i.text + (i.src === t.from ? '' : i.src === 'widget' ? '(위젯에서)' : '(큰 창에서)')).join(' / ');
    if (left) note += ` (칸에 남음: ${left})`;
    ok = added.length === 1 && added[0].text === t.want && added[0].src === t.from && !left;
  } else {
    const lines = t.area === 'plain' ? $('plain').innerText.trim().split('\n').map((s) => s.trim()) : texts();
    got = lines.join(' / ');
    ok = lines.join('\n') === t.want.join('\n');
    if (t.area === 'editor') {
      const s = shown();
      if (s.replace(/\s+/g, '') !== lines.join('').replace(/[☐↳\s]/g, '')) {
        ok = false;
        note += ` (화면: ${s.replace(/\s+/g, ' ').trim()})`;
      }
    }
    if (t.id === 'E4' && fields.widget?.trim()) {
      ok = false; // the syllable also landed in the other window
      note += ` (위젯 칸: ${fields.widget})`;
    }
    // Correct text proves nothing unless a syllable was still composing at the Backspace or the
    // click. A click or window switch ends the composition within a few ms of its mousedown or
    // blur (either order); the next syllable typed by hand comes far later.
    const mine = (type) => c.evs.filter((e) => e.w === 'main' && e.type === type && (type !== 'mousedown' || e.ed));
    if (ok && t.backspace && !mine('keydown').some((e) => e.code === 'Backspace' && e.comp)) {
      ok = null;
      note += ' (조합 중 Backspace 아님)';
    }
    const ends = mine('compositionend');
    if (ok && t.commitBy && !mine(t.commitBy).some((e) => ends.some((ce) => Math.abs(e.t - ce.t) < 150))) {
      ok = null;
      note += ' (입력 중 클릭 아님)';
    }
  }
  if (t.kind !== 'text') {
    const p = presses(c.evs, t.from ?? 'main');
    if (p.count !== 1) {
      ok = false;
      note += ` (Enter ${p.count}회)`;
    } else if (!p.composing && ok) {
      ok = null; // the Enter did not land on a composing syllable, so the test did not run
      note += ' (조합 중 Enter 아님)';
    }
  }
  return { ok, got: got + note };
}

// k/b = Enter/Backspace keydown with keyCode, * = isComposing, ce:x = compositionend data, w = widget.
// Keeps keydowns, compositionends within 100 ms of one, and the last compositionend.
function sig(evs) {
  const keys = evs.filter((e) => e.type === 'keydown');
  const lastCe = evs.filter((e) => e.type === 'compositionend').at(-1);
  const near = (e) => keys.some((k) => k.w === e.w && Math.abs(k.t - e.t) < 100);
  return evs
    .filter((e) => e.type === 'keydown' || e === lastCe || (e.type === 'compositionend' && near(e)))
    .map((e) => (e.w === 'widget' ? 'w' : '') + (e.type === 'keydown' ? `${e.code === 'Backspace' ? 'b' : 'k'}${e.keyCode}${e.comp ? '*' : ''}` : `ce:${e.data}`))
    .join(',');
}

async function check() {
  const c = cur;
  if (!c || c.busy) return null;
  // Nothing typed in the test's window since start (an extra or slow double click): record nothing.
  const w = c.t.from ?? 'main';
  if (!c.evs.some((e) => e.w === w && ['keydown', 'compositionend', 'tray'].includes(e.type))) {
    $('now-got').textContent = `${c.t.id}: 입력이 없어 기록하지 않았습니다. 할 수 없는 시험이면 [건너뛰기].`;
    return null;
  }
  c.busy = true;
  await sleep(150); // let a composition committed by the click land
  const r = { ...verdict(c), sig: sig(c.evs) };
  const prev = results[c.t.id] ?? { tries: '' };
  results[c.t.id] = { tries: prev.tries + mark(r.ok), last: r, fail: prev.fail ?? (r.ok === false ? r : undefined) };
  save();
  const label = { O: '통과', X: '실패', '?': '무효: 안내대로 다시 해 주세요' }[mark(r.ok)];
  document.activeElement?.blur(); // a later Space or Enter must not press [확인] again
  // '?' repeats the test. With nothing left, the same test restarts, so repeats are recorded too.
  const next = TESTS.find(pending);
  start((r.ok === null || !next ? c.t : next).id);
  const end = next || r.ok === null ? '' : ENDED;
  $('now-got').textContent = `직전 ${c.t.id}: ${label} (${r.got || '비어 있음'}).${end}`;
  return r;
}

// A skip is recorded as S, so the runner does not keep coming back to a test that cannot be done.
function skip() {
  const t = cur?.t;
  if (!t) return;
  const prev = results[t.id]?.tries ?? '';
  if (!/[OXS]/.test(prev)) {
    results[t.id] = { ...results[t.id], tries: prev + 'S' };
    save();
  }
  const next = TESTS.find(pending);
  start((next ?? TESTS[(TESTS.indexOf(t) + 1) % TESTS.length]).id);
  $('now-got').textContent = `직전 ${t.id}: 건너뜀.${next ? '' : ENDED}`;
}

async function reset() {
  results = {};
  obs = {};
  for (const key of ['results', 'obs', 'login']) localStorage.removeItem(key);
  await api.resetCrashes();
  crashList = [];
  $('now-got').textContent = '';
  start(TESTS[0].id);
}

function summary() {
  const d = diagData;
  const m = metricsData;
  const lines = [];
  if (d) {
    const s = d.sqlite;
    const mem = !m ? '-' : m.privateMB ? `private ${m.privateMB}MB (합 ${m.workingSetMB}MB, ${m.procs}개)` : `${m.workingSetMB}MB (${m.procs}개)`;
    const inst = { user: '사용자 폴더', dev: '개발 실행', other: '기타 위치' }[d.inst];
    lines.push(`빌드 ${d.version}, ${d.osName} ${d.osBuild}, Electron ${d.electron}${d.safeMode ? ', 안전 모드' : ''}`);
    lines.push(`DB ${s.ok ? 'O' : `X (${String(s.error ?? '').slice(0, 80)})`}, 메모리 ${mem}, 설치 ${inst}${d.netData ? ', 데이터 폴더가 네트워크' : ''}`);
  }
  lines.push(TESTS.map((t) => `${t.id} ${results[t.id]?.tries || '-'}`).join(', '));
  lines.push(`관찰 ${OBS.map((o) => `${o.label}=${obs[o.id] ?? '-'}`).join(', ')}, 로그인 자동 시작=${localStorage.getItem('login') ?? '-'}`);
  lines.push(`충돌 ${crashList.length ? crashList.map(token).join(', ') : '없음'}`);
  if (results.T1?.last) lines.push(`T1 순서: ${results.T1.last.sig || '없음'}`);
  for (const t of TESTS) {
    const f = results[t.id]?.fail;
    if (f) lines.push(`${t.id} 실패: ${f.got || '비어 있음'} [${f.sig}]`);
  }
  return lines.join('\n');
}

function diagText() {
  const d = diagData;
  if (!d) return '진단 중';
  const m = metricsData;
  const s = d.sqlite;
  return [
    `Electron ${d.electron} / Chromium ${d.chrome} / Node ${d.node}`,
    `OS ${d.osName} ${d.osBuild} ${d.arch}`,
    `실행 파일 ${d.exe}`,
    s.ok ? `SQLite ${s.version}, FTS5 trigram ${s.fts}건, LIKE ${s.like}건` : `SQLite 실패: ${s.error ?? JSON.stringify(s)}`,
    m ? `메모리 private ${m.privateMB}MB, 작업 집합 합 ${m.workingSetMB}MB, 프로세스 ${m.procs}개` : '',
    d.safeMode ? '안전 모드: 지난 실행이 화면을 띄우기 전에 끝나서 GPU 가속을 껐습니다' : '',
    ...crashList.map((c) => `충돌 ${c.t} ${token(c)}`),
  ]
    .filter(Boolean)
    .join('\n');
}

function renderText() {
  $('summary').textContent = summary();
  $('diag').textContent = diagText();
}

function render() {
  $('tests').replaceChildren(
    ...TESTS.map((t) => {
      const li = document.createElement('li');
      li.textContent = `${t.id} ${t.name}  ${results[t.id]?.tries || '-'}`;
      li.className = cur?.t === t ? 'cur' : '';
      li.onclick = () => start(t.id);
      return li;
    }),
  );
  $('obs').replaceChildren(
    ...OBS.map((o) => {
      const div = document.createElement('div');
      const buttons = o.opts.map((opt) => {
        const b = document.createElement('button');
        b.textContent = opt;
        b.className = obs[o.id] === opt ? 'on' : '';
        b.onclick = () => {
          obs[o.id] = opt;
          save();
          render();
        };
        return b;
      });
      div.append(o.q, document.createElement('br'), ...buttons);
      return div;
    }),
  );
  renderText();
}

function renderItems() {
  $('items').replaceChildren(
    ...items
      .slice(-3)
      .reverse()
      .map((i) => Object.assign(document.createElement('li'), { textContent: `${i.text} (${i.src === 'widget' ? '위젯' : '이 창'})` })),
  );
}

api.onItems((list) => {
  items = list;
  renderItems();
});
api.onEvent((ev) => {
  if (ev.type === 'field') fields[ev.w] = ev.value;
  else if (cur && cur.evs.length < 300) cur.evs.push(ev);
});
api.onCrash((c) => {
  crashList.push(c);
  renderText();
});
api.onTrayOpen(() => {
  cur?.evs.push({ w: 'main', type: 'tray', t: Date.now() }); // T5 typed into another program still counts as a run
  if (cur?.t.id === 'T5') $('cap').focus();
});
logIme('main');
attachCapture($('cap'), 'main');
$('check').onclick = check;
$('retry').onclick = () => cur && start(cur.t.id);
$('skip').onclick = skip;
$('reset').onclick = reset;
window.spike = { start, check, skip, reset, summary, editor };

(async () => {
  items = await api.items();
  renderItems();
  diagData = await api.diag();
  // Results belong to one build: a newer build starts clean.
  if (localStorage.getItem('version') !== diagData.version) {
    for (const key of ['results', 'obs', 'login']) localStorage.removeItem(key);
    localStorage.setItem('version', diagData.version);
    results = {};
    obs = {};
  }
  if (diagData.loginLaunch) localStorage.setItem('login', 'O');
  crashList = diagData.crashes;
  start((TESTS.find(pending) ?? TESTS[0]).id);
  metricsData = await api.metrics();
  renderText();
  setInterval(async () => {
    metricsData = await api.metrics();
    renderText();
  }, 5000);
})();
