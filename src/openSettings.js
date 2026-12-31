window.addEventListener('click', (e) => {
  if (!e.target.closest('#ub-card [data-a="settings"]')) return;
  e.preventDefault();
  e.stopPropagation();
  document.getElementById('ub-card')?.remove();
  setTimeout(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: ',', ctrlKey: true, bubbles: true })), 50);
}, true);