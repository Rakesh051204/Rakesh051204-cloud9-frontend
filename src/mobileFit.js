const style = document.createElement('style');
style.textContent = `
@media (max-width: 700px) {
  #qn, #ub-card { left: 8px !important; right: 8px !important; width: auto !important; max-width: none !important; bottom: calc(8px + env(safe-area-inset-bottom, 0px)) !important; max-height: calc(100dvh - 80px); overflow-y: auto; }
  #qn button, #ub-card .row { min-height: 44px; }
  #qn input, #qn textarea { font-size: 16px !important; }
}`;
document.head.appendChild(style);