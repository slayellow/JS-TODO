// Handler time, not event.timeStamp: the IME's synthesized keydown and the real one may carry
// timestamps from different clocks, but both reach the page within a few milliseconds.
const stamp = () => Math.round(performance.timeOrigin + performance.now());

// Quick capture: Enter adds the text, except the Enter that commits an IME composition.
export function attachCapture(input, src) {
  const report = () => window.api.event({ w: src, type: 'field', value: input.value });
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    window.api.add(text, src);
    input.value = '';
    // Some IMEs re-insert the committed syllable after the field is cleared.
    setTimeout(report, 300);
  });
  input.addEventListener('input', report);
  input.addEventListener('blur', report);
}

// Forward the events that show how the IME orders Enter/Backspace and commits, to the runner window.
export function logIme(w) {
  document.addEventListener(
    'keydown',
    (e) => {
      if (/Enter|Backspace/.test(e.code)) {
        window.api.event({ w, type: 'keydown', code: e.code, keyCode: e.keyCode, comp: e.isComposing, t: stamp() });
      }
    },
    true,
  );
  document.addEventListener('compositionend', (e) => window.api.event({ w, type: 'compositionend', data: e.data, t: stamp() }), true);
  // A click or window switch ends a composing syllable within a few ms of its mousedown or blur.
  document.addEventListener('mousedown', (e) => window.api.event({ w, type: 'mousedown', ed: !!e.target.closest?.('#editor'), t: stamp() }), true);
  window.addEventListener('blur', () => window.api.event({ w, type: 'blur', t: stamp() }));
}
