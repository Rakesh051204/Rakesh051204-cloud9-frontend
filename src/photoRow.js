// clean photo row for image blocks that show "+N more"
const rows = new Map();
const JUNK = /\.svg(\?|$)|^data:image\/svg|logo|icon|favicon|sprite|avatar|badge/i;
const good = (img) => !JUNK.test(img.currentSrc || img.src) && img.naturalWidth >= 300 && img.naturalHeight >= 200;

function findGrids() {
  const grids = new Set();
  document.querySelectorAll('img').forEach((img) => {
    if (img.closest('.photo-row')) return;
    let n = img.parentElement;
    for (let i = 0; n && i < 5; i++, n = n.parentElement) {
      if (n.textContent.trim().length > 40) return;
      if (/\+\s*\d+\s*more/i.test(n.textContent) && n.querySelectorAll('img').length >= 2) { grids.add(n); return; }
    }
  });
  return grids;
}

function build() {
  rows.forEach((row, grid) => { if (!grid.isConnected) { row.remove(); rows.delete(grid); } });
  findGrids().forEach((grid) => {
    const imgs = [...grid.querySelectorAll('img')];
    if (!imgs.every((i) => i.complete)) return;
    const photos = imgs.filter(good).slice(0, 3);
    const key = photos.map((i) => i.src).join('|');
    const old = rows.get(grid);
    if (old && old.dataset.key === key && old.isConnected) return;
    if (old) old.remove();
    if (!photos.length) { grid.style.display = ''; rows.delete(grid); return; }
    const row = document.createElement('div');
    row.className = 'photo-row';
    row.dataset.key = key;
    row.style.cssText = 'display:grid;gap:6px;margin:12px 0;width:100%;grid-template-columns:' + (photos.length === 1 ? 'minmax(0,360px)' : 'repeat(' + photos.length + ',minmax(0,1fr))');
    photos.forEach((original) => {
      const copy = document.createElement('img');
      copy.src = original.currentSrc || original.src;
      copy.alt = original.alt;
      copy.className = original.className.includes('keep-color') ? 'keep-color' : '';
      copy.style.cssText = 'width:100%;height:200px;object-fit:cover;object-position:top;border-radius:14px;cursor:pointer';
      copy.onclick = () => original.click();
      row.appendChild(copy);
    });
    grid.before(row);
    grid.style.display = 'none';
    rows.set(grid, row);
  });
}
setInterval(build, 500);