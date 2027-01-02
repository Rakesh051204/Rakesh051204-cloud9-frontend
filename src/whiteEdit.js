// white message edit box, removed again when editing ends
let painted = [];
function paint(el, styles) {
  painted.push([el, el.getAttribute('style'), Object.keys(styles)]);
  Object.entries(styles).forEach(([k, v]) => el.style.setProperty(k, v, 'important'));
}
function unpaint() {
  painted.forEach(([el, , keys]) => keys.forEach((k) => el.style.removeProperty(k)));
  painted = [];
}

function find() {
  for (const field of document.querySelectorAll('textarea, [contenteditable="true"]')) {
    if (field.closest('#search-box')) continue;
    let box = field.parentElement;
    for (let i = 0; box && i < 4; i++, box = box.parentElement) {
      const buttons = [...box.querySelectorAll('button')];
      const save = buttons.find((b) => b.textContent.trim() === 'Save');
      const cancel = buttons.find((b) => b.textContent.trim() === 'Cancel');
      if (save && cancel) return { box, field, save, cancel };
    }
  }
  return null;
}

let current = null;
function fix() {
  const found = find();
  if (found && current === found.field) return;
  unpaint();
  current = found ? found.field : null;
  if (!found) return;
  const flip = [document.documentElement, document.body].map((n) => getComputedStyle(n).filter).find((f) => f.includes('invert'));
  paint(found.box, { background: '#fff', border: '1px solid #e5e5e5', filter: flip || 'none' });
  paint(found.field, { background: '#fff', color: '#1f1f1f', 'caret-color': '#1f1f1f', border: '1px solid #e5e5e5', 'border-radius': '10px' });
  paint(found.cancel, { background: '#fff', color: '#1f1f1f' });
  paint(found.save, { background: '#1f1f1f', color: '#fff' });
}
new MutationObserver(fix).observe(document.body, { childList: true, subtree: true });
fix();