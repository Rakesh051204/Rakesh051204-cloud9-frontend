import { useState, useEffect } from 'react';
import { connectorsApi } from '../api/connectors';
import BrandLogo from './BrandLogo';

// [provider, name, category, domain, description]  provider '' = not ready yet
const LIST = [
  ['google', 'Gmail', 'Productivity', 'mail.google.com', 'Search your inbox, summarise threads and draft replies'],
  ['google', 'Google Calendar', 'Productivity', 'calendar.google.com', 'Check your schedule and plan your day'],
  ['google', 'Google Drive', 'Productivity', 'drive.google.com', 'Find files and pull them into answers'],
  ['notion', 'Notion', 'Productivity', 'notion.so', 'Search your pages, docs and notes'],
  ['slack', 'Slack', 'Communication', 'slack.com', 'Read channels and write messages'],
  ['github', 'GitHub', 'Developer', 'github.com', 'Look up repositories, issues and pull requests'],
  ['', 'Outlook', 'Communication', 'outlook.com', 'Search your email and calendar'],
  ['', 'Canva', 'Design', 'canva.com', 'Create and preview designs'],
  ['', 'Dropbox', 'Productivity', 'dropbox.com', 'Find files and shared folders'],
];
const CSS = `
.pl { color: #13343b; background: #fff; max-width: 1000px; margin: 0 auto; padding: 8px 4px 40px; }
.pl img { filter: none !important; }
.pl h1 { margin: 0; font-size: 22px; font-weight: 600; }
.pl .dim { color: #6b7b7f; font-size: 13.5px; }
.pl input, .pl select { border: 1px solid #cecec9 !important; border-radius: 12px; background: #fff !important; color: #13343b !important; padding: 10px 14px; font-size: 14px; outline: none; }
.pl .find { width: 100%; box-sizing: border-box; margin: 16px 0; }
.pl .bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.pl .bar button { border: 0; border-radius: 999px; background: none; color: #13343b; padding: 7px 14px; cursor: pointer; }
.pl .bar button.on { background: #e2e2de; font-weight: 600; }
.pl h2 { margin: 24px 0 10px; font-size: 15px; font-weight: 600; }
.pl .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 12px; }
.pl .card { display: flex; gap: 12px; align-items: flex-start; padding: 14px; border: 1px solid #dddcd8; border-radius: 14px; }
.pl .card p { margin: 2px 0 0; }
.pl .add { flex: none; border: 1px solid #cecec9; border-radius: 10px; background: #fff; color: #13343b; padding: 5px 11px; cursor: pointer; }
.pl .add:disabled { color: #8a979a; cursor: default; }`;

export default function ConnectorsPage() {
  const [tab, setTab] = useState('Plugins');
  const [view, setView] = useState('Discover');
  const [cat, setCat] = useState('All categories');
  const [q, setQ] = useState('');
  const [on, setOn] = useState({});
  const [note, setNote] = useState('');
  const load = () => connectorsApi.list().then((r) => {
    const map = {};
    (r?.connectors || []).forEach((c) => { map[c.provider] = c.connected; });
    setOn(map);
    setNote('');
  }).catch(() => setNote('Could not reach the server, so connection status is not shown.'));
  useEffect(() => { load(); }, []);

  const click = async (p) => {
    try {
      if (on[p]) { await connectorsApi.disconnect(p); await load(); return; }
      const go = { google: 'connectGoogle', notion: 'connectNotion', slack: 'connectSlack', github: 'connectGithub' }[p];
      await connectorsApi[go]();
    } catch { setNote('That did not work. Please try again.'); }
  };

  const shown = LIST.filter(([p, name, c, , d]) => (view === 'Discover' || on[p]) && (cat === 'All categories' || c === cat) && (name + d).toLowerCase().includes(q.toLowerCase()));
  const groups = [...new Set(shown.map((x) => x[2]))];
  const light = document.documentElement.dataset.stoicTheme === 'light';

  return (
    <div className="pl" style={light ? { filter: 'invert(1) hue-rotate(180deg)' } : undefined}>
      <style>{CSS}</style>
      <h1>Plugins</h1>
      <div className="dim">Connect your apps so Stoic can work with them.</div>
      <input className="find" placeholder="Search plugins and connectors" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="bar">
        {['Plugins', 'Skills'].map((x) => <button key={x} className={tab === x ? 'on' : ''} onClick={() => setTab(x)}>{x}</button>)}
        <span className="dim">|</span>
        {['Discover', 'Installed'].map((x) => <button key={x} className={view === x ? 'on' : ''} onClick={() => setView(x)}>{x}</button>)}
        <select style={{ marginLeft: 'auto' }} value={cat} onChange={(e) => setCat(e.target.value)}>
          {['All categories', 'Productivity', 'Communication', 'Developer', 'Design'].map((x) => <option key={x}>{x}</option>)}
        </select>
      </div>
      {note && <p className="dim">{note}</p>}
      {tab === 'Skills' ? <p className="dim">Skills are not available yet.</p> : null}
      {tab === 'Plugins' && !shown.length ? <p className="dim">Nothing here yet.</p> : null}
      {tab === 'Plugins' && groups.map((g) => (
        <div key={g}>
          <h2>{g}</h2>
          <div className="grid">
            {shown.filter((x) => x[2] === g).map(([p, name, , domain, d]) => (
              <div className="card" key={name}>
                <BrandLogo domain={domain} Fallback={() => <b>{name[0]}</b>} size={26} />
                <div style={{ flex: 1, minWidth: 0 }}><b>{name}</b><p className="dim">{d}</p></div>
                <button className="add" disabled={!p} onClick={() => click(p)}>{!p ? 'Soon' : on[p] ? 'Remove' : '+'}</button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}