import QuietThinking from './QuietThinking.jsx';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import BuildActivity from './BuildActivity.jsx';
import BuildWorkspace from './BuildWorkspace.jsx';
import './build.css';

const CSS = `
.gc { margin-top: 12px; max-width: 640px; border: 1px solid rgba(255,255,255,.14); border-radius: 20px; overflow: hidden; background: #161617; color: #e8e8e6; }
.gc-head { display: flex; align-items: center; gap: 10px; padding: 12px; }
.gc-mark { width: 24px; height: 24px; flex: none; color: #4d8dff; }
.gc.on .gc-mark .r1 { transform-origin: 12px 12px; animation: gcSpin 1.4s linear infinite; }
.gc.on .gc-mark .r2 { transform-origin: 12px 12px; animation: gcSpin 1s linear infinite reverse; }
.gc-name { flex: 1; min-width: 0; }
.gc-name b { display: block; font: 600 15px/1.3 Georgia, serif; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gc-name small { display: block; font-size: 12.5px; opacity: .6; }
.gc-seg { display: flex; padding: 3px; border-radius: 99px; background: rgba(255,255,255,.08); }
.gc-seg button { border: 0; border-radius: 99px; padding: 5px 12px; background: none; color: inherit; font-size: 12.5px; cursor: pointer; }
.gc-stage { position: relative; display: flex; align-items: center; justify-content: center; width: 100%; height: 420px; overflow: hidden; border: 0; border-top: 1px solid rgba(255,255,255,.1); padding: 10px; box-sizing: border-box; background: #101011; cursor: pointer; }
.gc-stage iframe { width: 100%; height: 100%; border: 0; transform: none; pointer-events: none; background: #fff; }
.gc-phone { position: relative; width: 220px; height: 396px; max-height: 100%; display: flex; flex-direction: column; border-radius: 34px; background: #262628; padding: 7px; box-sizing: border-box; box-shadow: 0 18px 44px rgba(0,0,0,.5); }
.gc-phone iframe { flex: 1; min-height: 0; border-radius: 22px; background: #fff; transform: none; width: 100%; height: 100%; }
.gc-pbar { height: 18px; background: #fff; border-radius: 22px 22px 0 0; display: flex; align-items: center; justify-content: space-between; padding: 0 12px; font: 600 8px system-ui, sans-serif; color: #111; }
.gc-pbar i { width: 40px; height: 10px; border-radius: 99px; background: #111; display: block; }
.gc-phome { height: 14px; background: #fff; border-radius: 0 0 22px 22px; display: flex; align-items: center; justify-content: center; }
.gc-phome i { width: 56px; height: 3px; border-radius: 99px; background: #111; display: block; }
.gc.on { border: 2px solid #4d8dff; box-shadow: 0 4px 26px rgba(29,92,196,.45); }
.gs-btn { border: 1px solid rgba(255,255,255,.2); border-radius: 99px; padding: 6px 13px; background: none; color: inherit; font-size: 12.5px; cursor: pointer; }
.gs-line { list-style: none; margin: 0; padding: 4px 16px 12px; display: grid; gap: 8px; font-size: 13px; }
.gs-line li { display: flex; align-items: center; gap: 10px; opacity: .65; }
.gs-line li::before { content: ""; width: 8px; height: 8px; flex: none; border-radius: 50%; background: #22c55e; }
.gs-line li.now { opacity: 1; font-weight: 600; }
.gs-line li.now::before { background: #4d8dff; animation: gsPulse 1s ease-in-out infinite alternate; }
.gs-print { position: absolute; inset: 14px; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 14px 1fr 64px; gap: 12px; overflow: hidden; }
.gs-print i { border-radius: 12px; background: rgba(255,255,255,.08); }
.gs-print .a { grid-column: 1 / -1; width: 42%; }
.gs-print .b { grid-column: 1 / -1; background: rgba(77,141,255,.18); }
.gs-print em { position: absolute; top: 0; bottom: 0; width: 40%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.16), transparent); animation: gsSweep 1.2s linear infinite; }
@keyframes gsSweep { from { left: -40%; } to { left: 100%; } }
@keyframes gsPulse { to { opacity: .3; } }
@keyframes gcSpin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .gc * { animation: none !important; } }`;

function pageOf(files) {
  if (files['__bundle.html']?.content) return files['__bundle.html'].content;
  let html = files['index.html']?.content || '';
  const css = files['styles.css']?.content;
  const js = files['script.js']?.content;
  if (css) html = html.replace(/<link[^>]*href=["']styles\.css["'][^>]*>/i, () => '<style>' + css + '</style>');
  if (js) html = html.replace(/<script[^>]*src=["']script\.js["'][^>]*><\/script>/i, () => '<script>' + js + '</script>');
  return html;
}

function fillBox(text) {
  const ta = [...document.querySelectorAll('textarea')].pop();
  if (ta) {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(ta, text);
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    ta.focus();
    return;
  }
  const ed = [...document.querySelectorAll('[contenteditable="true"]')].pop();
  if (ed) {
    ed.textContent = text;
    ed.dispatchEvent(new InputEvent('input', { bubbles: true, data: text }));
    ed.focus();
  }
}

const CHIP_CSS = `
.gc-chips { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 12px 12px; }
.gc-chips button { border: 1px solid rgba(127,127,127,.35); border-radius: 99px; padding: 8px 14px; background: none; color: inherit; font-size: 13px; cursor: pointer; }
.gc-chips button:hover { background: rgba(127,127,127,.12); }
`;

const CHIPS = ['Make it look like Gemini', 'Add a settings screen', 'Switch to dark mode'];

function BuildChips({ files, onFill }) {
  const n = Object.keys(files || {}).filter((p) => p.indexOf('__') !== 0).length;
  if (!n) return null;
  return (
    <div className="gc-chips">
      <style>{CHIP_CSS}</style>
      {CHIPS.map((x) => <button key={x} type="button" onClick={() => onFill(x)}>{x}</button>)}
    </div>
  );
}

function BuildCard({ build, done, onCode, onPreview }) {
  const files = build.files || {};
  const names = Object.keys(files).filter((p) => p.indexOf('__') !== 0);
  if (done && !names.length) return null;
  const page = pageOf(files);
  const showPage = !!page && (done || page.length > 120);
  const mobile = build.mobile || /\b(mobile|phone|android|ios|iphone|app)\b/i.test(title + ' ' + (build.headline || '') + ' ' + (build.prompt || '')) || /<meta[^>]+name=["']viewport["']/i.test(page || '');
  const title = build.title || /<title>([^<]{1,60})<\/title>/i.exec(files['index.html']?.content || '')?.[1] || (done ? 'Your build' : 'Building your project');
  const steps = (build.steps || []).filter((s) => s.kind !== 'note').slice(-4);
  const save = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([page], { type: 'text/html' }));
    a.download = 'stoic-build.html';
    a.click();
  };

  return (
    <div className={done ? 'gc' : 'gc on'}>
      <div className="gc-head">
        <svg className="gc-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path className="r1" d="M12 2a10 10 0 1 0 10 10" />
          <path className="r2" d="M12 6a6 6 0 1 0 6 6" />
        </svg>
        <div className="gc-name">
          <b>{title}</b>
          <small>{done ? names.length + (names.length === 1 ? ' file' : ' files') : 'Building...'}</small>
        </div>
        {page ? <button type="button" className="gs-btn" onClick={save}>Export</button> : null}
        {names.length ? (
          <div className="gc-seg">
            <button type="button" onClick={onCode}>Code</button>
            <button type="button" onClick={onPreview}>Preview</button>
          </div>
        ) : null}
      </div>
      {done ? null : (
        <ul className="gs-line" aria-live="polite">
          {steps.map((s, n) => <li key={s.id || n} className={n === steps.length - 1 ? 'now' : 'ok'}>{s.label}</li>)}
        </ul>
      )}
      <button type="button" className="gc-stage" aria-label={showPage ? 'Open preview' : 'Open code'} onClick={showPage ? onPreview : onCode}>
        {showPage ? (
          mobile ? (
            <span className="gc-phone">
              <span className="gc-pbar"><span>9:41</span><i /><span>5G</span></span>
              <iframe title="Build preview" sandbox="allow-scripts" tabIndex={-1} srcDoc={page} />
              <span className="gc-phome"><i /></span>
            </span>
          ) : (
            <iframe title="Build preview" sandbox="allow-scripts" tabIndex={-1} srcDoc={page} />
          )
        ) : (
          <span className="gs-print">
            <i className="a" /><i className="b" /><i className="c" /><i className="c" />
            {done ? null : <em />}
          </span>
        )}
      </button>
      {done ? <BuildChips files={files} onFill={fillBox} /> : null}
    </div>
  );
}

export default function BuildMessage({ build, done }) {
  const b = build || { steps: [], files: {}, t0: Date.now() };
  const isDone = !!done || !!b.done;
  const [now, setNow] = useState(Date.now());
  const [wsOpen, setWsOpen] = useState(false);
  const [openPath, setOpenPath] = useState('');
  const [tab, setTab] = useState('files');
  const endRef = useRef(0);
  useEffect(() => { if (b.autoOpen) { setTab('files'); setWsOpen(true); } }, [b.autoOpen]);

  useEffect(() => {
    if (isDone) return undefined;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [isDone]);

  useEffect(() => {
    if (!wsOpen) return undefined;
    document.body.classList.add('bd-open');
    return () => document.body.classList.remove('bd-open');
  }, [wsOpen]);

  if (isDone && !endRef.current) endRef.current = Date.now();
  const elapsed = Math.max(0, Math.round(((endRef.current || now) - (b.t0 || now)) / 1000));

  const open = (p) => { if (p === '__terminal' || p === '__browser') { setTab(p === '__terminal' ? 'terminal' : 'browser'); setWsOpen(true); return; } setOpenPath(p); setTab('files'); setWsOpen(true); };
  if (!b.steps || !b.steps.length) return null;

  return (
    <div style={{ margin: '8px 0 14px' }}>
      <style>{CSS}</style>
      <QuietThinking steps={b.steps} running={!isDone} elapsed={elapsed} />
      <BuildCard build={b} done={isDone}
        onCode={() => { const n = Object.keys(b.files || {}).find((p) => p.indexOf('__') !== 0); open(openPath || n || ''); }}
        onPreview={() => { setTab('preview'); setWsOpen(true); }} />
      {wsOpen ? createPortal(
        <div className="bd-dock">
          <BuildWorkspace files={b.files || {}} openPath={openPath} onSelect={setOpenPath} onClose={() => setWsOpen(false)} tab={tab} setTab={setTab} steps={b.steps || []} />
        </div>,
        document.body
      ) : null}
    </div>
  );
}