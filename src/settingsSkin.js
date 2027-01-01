const css = document.createElement('style');
const L = 'html[data-stoic-theme="light"] .st-ov';
css.textContent = `
${L} { filter: invert(1) hue-rotate(180deg) !important; background: rgba(0,0,0,.45) !important; }
${L} img, ${L} svg image { filter: none !important; }
${L} .st-panel, ${L} .st-lang { position: relative !important; background: #fff !important; color: #13343b !important; border: 1px solid #d8d8d4 !important; border-radius: 20px !important; box-shadow: 0 24px 70px rgba(0,0,0,.25) !important; }
${L} .st-panel { max-width: 1000px !important; }
${L} .st-top { position: absolute !important; top: 14px !important; right: 14px !important; padding: 0 !important; z-index: 6 !important; }
${L} .st-top span { display: none !important; }
${L} .st-x { width: 32px !important; height: 32px !important; align-items: center !important; justify-content: center !important; border: 1px solid #d8d8d4 !important; border-radius: 50% !important; background: #fff !important; color: #13343b !important; }
${L} .st-main { border-top: 0 !important; }
${L} .st-nav { width: 270px !important; border-right: 1px solid #dddcd8 !important; background: #fff !important; }
${L} .st-ns input, ${L} .st-lsearch input, ${L} .st-in { background: #fff !important; color: #13343b !important; border: 1px solid #cecec9 !important; color-scheme: light !important; }
${L} .st-nsep, ${L} .st-sep { background: #dddcd8 !important; }
${L} .st-nb { color: #13343b !important; }
${L} .st-nb:hover, ${L} .st-lg:hover, ${L} .st-selo:hover, ${L} .st-btn:hover { background: #e8e8e5 !important; }
${L} .st-nav .st-nb.on, ${L} .st-lg.on { background: #dededb !important; color: #13343b !important; }
${L} .st-body { padding: 56px 32px 30px !important; background: #fcfcfb !important; }
${L} .st-list { background: #fff !important; border: 1px solid #dddcd8 !important; border-radius: 14px !important; padding: 0 16px !important; margin-top: 8px !important; }
${L} .st-row { border-bottom-color: #dddcd8 !important; }
${L} .st-card, ${L} .st-empty { background: #fff !important; border-color: #dddcd8 !important; border-radius: 14px !important; }
${L} .st-dim, ${L} .st-lab, ${L} .st-ns svg, ${L} .st-lsearch svg, ${L} .ca-d, ${L} .ca-link { color: #6b7b7f !important; }
${L} .st-btn { border-color: #cecec9 !important; color: #13343b !important; background: #fff !important; }
${L} .st-primary { background: #2465c0 !important; border-color: #2465c0 !important; color: #fff !important; }
${L} .st-primary:hover { background: #2465c0 !important; }
${L} .st-danger { color: #a4283c !important; border-color: #c4707c !important; }
${L} .st-selb, ${L} .st-selb:hover, ${L} .st-lg, ${L} .st-selo { color: #13343b !important; }
${L} .st-selm { background: #fff !important; border-color: #cecec9 !important; box-shadow: 0 10px 30px rgba(0,0,0,.14) !important; }
${L} .st-tg { background: #d5d5d0 !important; }
${L} .st-tg.on, ${L} .st-seg button.on { background: #2465c0 !important; color: #fff !important; }
${L} .st-seg { border-color: #cecec9 !important; }
${L} .st-seg button, ${L} .st-ti, ${L} .ca-chip, ${L} .ca-logo { background: #e5e5e2 !important; color: #13343b !important; }
${L} .st-ti button.on, ${L} .ca-chip.on { background: #13343b !important; color: #fff !important; }
@media (max-width: 700px) {
  ${L} { padding: 0 !important; }
  ${L} .st-panel { height: 100dvh !important; border-radius: 0 !important; }
  ${L} .st-nav { width: auto !important; flex-shrink: 0 !important; border-right: 0 !important; border-bottom: 1px solid #dddcd8 !important; padding-right: 56px !important; }
  ${L} .st-body { padding: 16px !important; }
}`;
document.head.appendChild(css);

/* CARDS */
const cards = document.createElement('style');
cards.textContent = `
.st-gl { padding: 10px 12px 4px; font-size: 12px; color: #8a979a; }
.st-cards { display: flex; gap: 10px; flex-shrink: 0; }
.st-cards button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; width: 92px; height: 70px; border: 1px solid #888; border-radius: 12px; background: none; color: inherit; font-size: 12px; cursor: pointer; }
.st-cards b { font-size: 20px; font-weight: 500; }
${L} .st-cards button { background: #fff !important; color: #13343b !important; border: 1px solid #cecec9 !important; }
.st-cards button.on, ${L} .st-cards button.on { border: 2px solid #2465c0 !important; }
${L} .st-lang { max-width: 760px !important; padding: 26px 26px 10px !important; }
${L} .st-lg.on { background: #d6e2f7 !important; }
${L} .st-lsearch input:focus { border: 2px solid #2465c0 !important; }
@media (max-width: 700px) { .st-gl { display: none; } .st-cards { gap: 6px; } .st-cards button { width: 62px; } }`;
document.head.appendChild(cards);