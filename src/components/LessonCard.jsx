import { useMemo, useState } from 'react';
import GeminiCodeBlock from './GeminiCodeBlock';

const CSS = `
.ls{margin:14px 0;max-width:640px;background:#0b0b0c;border:1px solid rgba(255,255,255,.08);border-radius:18px;overflow:hidden;color:#ececec;animation:lsIn .4s ease both}
.ls-head{padding:18px 20px 4px}
.ls-title{font-size:19px;font-weight:650;color:#fff;letter-spacing:-.01em}
.ls-sub{font-size:13px;color:#8d8d92;margin-top:3px}
.ls-needs{display:flex;flex-wrap:wrap;gap:7px;padding:12px 20px 2px;align-items:center}
.ls-nl{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#77777c;margin-right:4px}
.ls-chip{padding:5px 11px;border:1px solid rgba(255,255,255,.1);border-radius:999px;font-size:12.5px;color:#cfcfd2;background:rgba(255,255,255,.02)}
.ls-time{margin-left:auto;font-size:12px;color:#7C83DB}
.ls-dots{display:flex;gap:6px;padding:16px 20px 0}
.ls-dot{flex:1;height:3px;border-radius:3px;background:rgba(255,255,255,.1);cursor:pointer;border:none;padding:0;transition:background .3s}
.ls-dot.past{background:rgba(124,131,219,.55)}
.ls-dot.on{background:#7C83DB}
.ls-step{padding:18px 20px 8px;min-height:130px;animation:lsIn .3s ease both}
.ls-sn{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#7C83DB;font-weight:700}
.ls-st{font-size:18px;font-weight:600;color:#fff;margin:6px 0 8px}
.ls-sd{font-size:14.5px;line-height:1.6;color:#c4c4c8}
.ls-nav{display:flex;align-items:center;gap:10px;padding:10px 20px 18px}
.ls-b{background:transparent;border:1px solid rgba(255,255,255,.14);color:#ddd;border-radius:10px;padding:8px 16px;font-size:13.5px;cursor:pointer}
.ls-b:hover{background:rgba(255,255,255,.06)}
.ls-b:disabled{opacity:.35;cursor:default}
.ls-b.pri{background:#fff;color:#0b0b0c;border-color:#fff;font-weight:600}
.ls-b.pri:hover{background:#e6e6e6}
.ls-ct{margin-left:auto;font-size:12px;color:#77777c}
.ls-done{padding:20px;text-align:center;animation:lsIn .35s ease both}
.ls-dn{font-size:18px;font-weight:600;color:#fff;margin-bottom:6px}
.ls-tip{margin:10px auto 0;max-width:460px;font-size:13.5px;color:#a8a8ad;line-height:1.55;border-top:1px solid rgba(255,255,255,.07);padding-top:12px}
@keyframes lsIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
`;

function parse(code) {
  const ok = (o) => (o && typeof o === 'object' && Array.isArray(o.steps) && o.steps.length ? o : null);
  try { return ok(JSON.parse(code)); } catch (e) {}
  const s = code.indexOf('{');
  const e = code.lastIndexOf('}');
  if (s >= 0 && e > s) { try { return ok(JSON.parse(code.slice(s, e + 1))); } catch (x) {} }
  return null;
}

export default function LessonCard({ code = '' }) {
  const lesson = useMemo(() => parse(code), [code]);
  const [i, setI] = useState(0);
  if (!lesson) return <GeminiCodeBlock language="json" code={code} />;

  const steps = lesson.steps.map((s) => (typeof s === 'object' && s ? { t: String(s.t || s.title || ''), d: String(s.d || s.detail || '') } : { t: '', d: String(s) }));
  const needs = Array.isArray(lesson.needs) ? lesson.needs : [];
  const finished = i >= steps.length;
  const cur = steps[Math.min(i, steps.length - 1)];

  return (
    <div className="ls">
      <style>{CSS}</style>
      <div className="ls-head">
        <div className="ls-title">{String(lesson.title || 'Lesson')}</div>
        {lesson.subtitle ? <div className="ls-sub">{String(lesson.subtitle)}</div> : null}
      </div>
      {needs.length > 0 || lesson.time ? (
        <div className="ls-needs">
          {needs.length > 0 ? <span className="ls-nl">You need</span> : null}
          {needs.map((n, k) => <span className="ls-chip" key={k}>{String(n)}</span>)}
          {lesson.time ? <span className="ls-time">{String(lesson.time)}</span> : null}
        </div>
      ) : null}
      <div className="ls-dots">
        {steps.map((s, k) => (
          <button key={k} type="button" aria-label={'Step ' + (k + 1)} className={'ls-dot' + (k === i ? ' on' : k < i ? ' past' : '')} onClick={() => setI(k)} />
        ))}
      </div>
      {finished ? (
        <div className="ls-done">
          <div className="ls-dn">All done</div>
          <div style={{ fontSize: 14, color: '#a8a8ad' }}>You went through all {steps.length} steps.</div>
          {lesson.tip ? <div className="ls-tip">{String(lesson.tip)}</div> : null}
          <div style={{ marginTop: 14 }}><button type="button" className="ls-b" onClick={() => setI(0)}>Start again</button></div>
        </div>
      ) : (
        <div className="ls-step" key={i}>
          <div className="ls-sn">{'Step ' + (i + 1)}</div>
          {cur.t ? <div className="ls-st">{cur.t}</div> : null}
          <div className="ls-sd">{cur.d}</div>
        </div>
      )}
      {!finished ? (
        <div className="ls-nav">
          <button type="button" className="ls-b" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
          <button type="button" className="ls-b pri" onClick={() => setI(i + 1)}>{i === steps.length - 1 ? 'Finish' : 'Next'}</button>
          <span className="ls-ct">{(i + 1) + ' / ' + steps.length}</span>
        </div>
      ) : null}
    </div>
  );
}