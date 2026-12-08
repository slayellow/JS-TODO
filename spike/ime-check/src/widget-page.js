import { attachCapture, logIme } from './capture.js';

const list = document.getElementById('list');
const render = (items) =>
  list.replaceChildren(...items.slice(-8).reverse().map((i) => Object.assign(document.createElement('li'), { textContent: i.text })));

const cap = document.getElementById('cap');
logIme('widget');
attachCapture(cap, 'widget');
// Each test starts with an empty field, so text left by an earlier test cannot leak into it.
window.api.onClear(() => {
  cap.value = '';
  cap.dispatchEvent(new Event('input')); // reports the empty field
});
window.api.onItems(render);
window.api.items().then(render);
