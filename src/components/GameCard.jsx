import { useState, useEffect } from 'react';

const CSS = `
.pf { width: 100%; max-width: 640px; margin: 10px 0; background: #161615; border: 1px solid #ffffff1a; border-radius: 20px; overflow: hidden; color: #f2f2f0; }
.pf-head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 10px 12px; }
.pf-name { flex: 1; min-width: 120px; }
.pf-name b { display: block; font-size: 14px; }
.pf-name small { display: block; font-size: 12px; opacity: .65; }
.pf-head button, .pf-head a { border: 1px solid #ffffff26; border-radius: 99px; padding: 6px 12px; background: #ffffff14; color: inherit; font-size: 12px; font-weight: 600; text-decoration: none; cursor: pointer; }
.pf-stage { display: flex; justify-content: center; align-items: center; background: #0f0f10; }
.pf-wide .pf-stage { aspect-ratio: 8 / 5; }
.pf-wide .pf-screen { width: 100%; height: 100%; }
.pf-mob .pf-stage { padding: 18px 0; }
.pf-phone { position: relative; width: min(340px, calc(100% - 24px)); height: 680px; max-height: 78vh; display: flex; flex-direction: column; padding: 10px; box-sizing: border-box; border-radius: 46px; background: #262628; box-shadow: 0 20px 50px rgba(0,0,0,.45); }
.pf-bar { display: flex; justify-content: space-between; align-items: center; padding: 8px 22px; border-radius: 36px 36px 0 0; background: #fff; color: #111; font: 600 12px system-ui, sans-serif; }
.pf-bar i { width: 84px; height: 22px; border-radius: 99px; background: #111; }
.pf-screen { position: relative; flex: 1; min-height: 0; background: #fff; }
.pf-screen iframe { width: 100%; height: 100%; border: 0; display: block; }
.pf-home { height: 22px; border-radius: 0 0 36px 36px; background: #fff; display: flex; justify-content: center; align-items: center; }
.pf-home i { width: 110px; height: 4px; border-radius: 99px; background: #111; }
.pf-load { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 12px; padding: 18px; background: #fff; color: #1d5cc4; font-size: 13px; overflow: hidden; }
.pf-load i { border-radius: 14px; background: linear-gradient(100deg, #eef1f6 30%, #dbe7ff 50%, #eef1f6 70%); background-size: 220% 100%; animation: pfShine 1.2s linear infinite; }
.pf.full { position: fixed; inset: 0; z-index: 9999; max-width: none; margin: 0; border-radius: 0; display: flex; flex-direction: column; }
.pf.full .pf-stage { flex: 1; min-height: 0; aspect-ratio: auto; }
.pf.full .pf-phone { height: 100%; max-height: 760px; }
html[data-stoic-theme="light"] .pf-phone { background: #e4e4e6; }
@keyframes pfShine { to { background-position: -220% 0; } }
@media (prefers-reduced-motion: reduce) { .pf-load i { animation: none; } }`;

export default function GameCard(props) {
  const g = props.game || props;
  const url = g.url || '';
  const name = g.name || 'App';
  const headline = g.headline || '';
  const [phone, setPhone] = useState(() => /\b(mobile|phone|android|ios|iphone|app)\b/i.test(name + ' ' + headline));
  const [full, setFull] = useState(false);
  const [run, setRun] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!full) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setFull(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [full]);

  useEffect(() => { setReady(false); }, [run, phone, url]);

  if (!url) return null;

  const screen = (
    <div className="pf-screen">
      <iframe key={run + '-' + phone} src={url} title={name} sandbox="allow-scripts allow-pointer-lock" allow="fullscreen; autoplay" onLoad={() => setTimeout(() => setReady(true), 900)} />
      {ready ? null : (
        <div className="pf-load">
          <b>Creating your app...</b>
          <i style={{ height: 36 }} /><i style={{ height: 150 }} /><i style={{ height: 64 }} /><i style={{ height: 64 }} />
        </div>
      )}
    </div>
  );

  return (
    <div className={'pf ' + (phone ? 'pf-mob' : 'pf-wide') + (full ? ' full' : '')}>
      <style>{CSS}</style>
      <div className="pf-head">
        <div className="pf-name"><b>{name}</b>{headline ? <small>{headline}</small> : null}</div>
        <button type="button" onClick={() => setPhone(!phone)}>{phone ? 'Wide' : 'Phone'}</button>
        <button type="button" onClick={() => setRun((n) => n + 1)}>Restart</button>
        <button type="button" onClick={() => setFull(!full)}>{full ? 'Close' : 'Full screen'}</button>
        <a href={url} target="_blank" rel="noreferrer">New tab</a>
      </div>
      <div className="pf-stage">
        {phone ? (
          <div className="pf-phone">
            <div className="pf-bar"><span>9:41</span><i /><span>5G</span></div>
            {screen}
            <div className="pf-home"><i /></div>
          </div>
        ) : screen}
      </div>
    </div>
  );
}