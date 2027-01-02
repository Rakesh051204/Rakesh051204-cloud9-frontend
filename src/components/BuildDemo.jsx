import React, { useEffect, useRef, useState } from 'react';
import BuildActivity from './BuildActivity.jsx';
import BuildWorkspace from './BuildWorkspace.jsx';
import { runBuild } from '../lib/buildSim.js';
import './build.css';

export default function BuildDemo() {
  const [prompt, setPrompt] = useState('Make a top-down space shooter with enemy waves, power-ups, lives, score and a pause menu.');
  const [sent, setSent] = useState('');
  const [steps, setSteps] = useState([]);
  const [files, setFiles] = useState({});
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [msg, setMsg] = useState('');
  const [wsOpen, setWsOpen] = useState(false);
  const [openPath, setOpenPath] = useState('');
  const [tab, setTab] = useState('files');
  const cancel = useRef(null);
  const end = useRef(null);

  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => { if (running && end.current) end.current.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [steps.length]);
  useEffect(() => () => { if (cancel.current) cancel.current(); }, []);

  const start = () => {
    if (running || !prompt.trim()) return;
    setSent(prompt); setSteps([]); setFiles({}); setMsg(''); setElapsed(0); setRunning(true); setWsOpen(false); setOpenPath('');
    cancel.current = runBuild(prompt, (ev) => {
      if (ev.type === 'step') setSteps((s) => [...s.map((x) => ({ ...x, live: false })), { ...ev.step, live: true }]);
      else if (ev.type === 'child') setSteps((s) => s.map((x) => (x.id === ev.to ? { ...x, children: [...(x.children || []), ev.step] } : x)));
      else if (ev.type === 'files') setFiles((f) => ({ ...f, ...ev.files }));
      else if (ev.type === 'done') { setSteps((s) => s.map((x) => ({ ...x, live: false }))); setMsg(ev.message); setRunning(false); }
    });
  };

  const open = (p) => { setOpenPath(p); setTab('files'); setWsOpen(true); };
  const download = () => {
    const html = files['index.html'] && files['index.html'].content;
    if (!html) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    a.download = 'vesper-drift.html';
    a.click();
  };

  return (
    <div className="bd">
      <div className="bd-chat">
        <div className="bd-scroll">
          <div className="bd-inner">
            {sent ? <div className="bd-user">{sent}</div> : <div style={{ marginTop: 80, color: '#8a8a86', textAlign: 'center' }}>Describe what to build, then press Build.</div>}
            {sent ? <BuildActivity steps={steps} running={running} elapsed={elapsed} onOpen={open} activePath={wsOpen ? openPath : ''} /> : null}
            {msg ? (
              <div className="bd-done">
                <p>{msg}</p>
                <div className="bd-act">
                  <button onClick={() => { setTab('preview'); setWsOpen(true); }}>Open preview</button>
                  <button onClick={download}>Download</button>
                </div>
              </div>
            ) : null}
            <div ref={end} />
          </div>
        </div>
        <div className="bd-bar">
          <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Ask anything" />
          <button className="bd-go" disabled={running} onClick={start}>{running ? 'Building…' : 'Build'}</button>
        </div>
      </div>
      {wsOpen ? (
        <div className="bd-ws">
          <BuildWorkspace files={files} openPath={openPath} onSelect={setOpenPath} onClose={() => setWsOpen(false)} tab={tab} setTab={setTab} />
        </div>
      ) : null}
    </div>
  );
}