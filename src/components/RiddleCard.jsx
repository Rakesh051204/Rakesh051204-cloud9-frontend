import { useMemo, useState } from 'react';
import GeminiCodeBlock from './GeminiCodeBlock';

const CSS = `
.rd{margin:14px 0;max-width:600px;background:#0b0b0c;border:1px solid rgba(255,255,255,.08);border-radius:18px;overflow:hidden;color:#ececec;animation:rdIn .4s ease both}
.rd-head{display:flex;align-items:center;padding:16px 20px 0}
.rd-title{font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:#7C83DB;font-weight:700;flex:1}
.rd-score{font-size:12.5px;color:#8d8d92}
.rd-q{padding:14px 20px 6px;font-size:19px;line-height:1.5;color:#fff;font-weight:500;animation:rdIn .3s ease both}
.rd-hints{padding:2px 20px;display:flex;flex-direction:column;gap:6px}
.rd-h{font-size:13.5px;color:#b9b9bd;border-left:2px solid #7C83DB;padding:2px 0 2px 10px;animation:rdIn .3s ease both}
.rd-ans{margin:10px 20px 0;padding:12px 14px;border:1px solid rgba(124,131,219,.45);border-radius:12px;background:rgba(124,131,219,.08);animation:rdIn .3s ease both}
.rd-av{font-size:16px;font-weight:650;color:#fff}
.rd-aw{font-size:13px;color:#a8a8ad;margin-top:4px;line-height:1.5}
.rd-row{display:flex;flex-wrap:wrap;gap:8px;padding:14px 20px 18px;align-items:center}
.rd-b{background:transparent;border:1px solid rgba(255,255,255,.14);color:#ddd;border-radius:10px;padding:8px 15px;font-size:13.5px;cursor:pointer}
.rd-b:hover{background:rgba(255,255,255,.06)}
.rd-b:disabled{opacity:.35;cursor:default}
.rd-b.pri{background:#fff;color:#0b0b0c;border-color:#fff;font-weight:600}
.rd-b.ok{border-color:rgba(80,200,120,.6);color:#8be0a8}
.rd-b.no{border-color:rgba(229,119,107,.6);color:#f0a198}
.rd-fin{padding:26px 20px 22px;text-align:center;animation:rdIn .35s ease both}
.rd-fs{font-size:34px;font-weight:700;color:#fff}
@keyframes rdIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
`;

function parse(code) {
  const ok = (o) => (o && typeof o === 'object' && Array.isArray(o.riddles) && o.riddles.length ? o : null);
  try { return ok(JSON.parse(code)); } catch (e) {}
  const s = code.indexOf('{');
  const e = code.lastIndexOf('}');
  if (s >= 0 && e > s) { try { return ok(JSON.parse(code.slice(s, e + 1))); } catch (x) {} }
  return null;
}

export default function RiddleCard({ code = '' }) {
  const data = useMemo(() => parse(code), [code]);
  const [i, setI] = useState(0);
  const [hints, setHints] = useState(0);
  const [shown, setShown] = useState(false);
  const [score, setScore] = useState(0);
  const [marked, setMarked] = useState(false);
  if (!data) return <GeminiCodeBlock language="json" code={code} />;

  const list = data.riddles.map((r) => ({ q: String(r.q || r.question || ''), hints: Array.isArray(r.hints) ? r.hints.map(String) : [], a: String(r.a || r.answer || ''), why: String(r.why || '') }));
  const done = i >= list.length;
  const r = list[Math.min(i, list.length - 1)];

  const next = (gain) => {
    if (gain) setScore(score + 1);
    setI(i + 1); setHints(0); setShown(false); setMarked(false);
  };
  const restart = () => { setI(0); setHints(0); setShown(false); setScore(0); setMarked(false); };

  return (
    <div className="rd">
      <style>{CSS}</style>
      <div className="rd-head">
        <div className="rd-title">{String(data.title || 'Riddle time')}</div>
        {!done ? <div className="rd-score">{'Riddle ' + (i + 1) + ' / ' + list.length + ' \u00b7 Score ' + score}</div> : null}
      </div>
      {done ? (
        <div className="rd-fin">
          <div className="rd-fs">{score + ' / ' + list.length}</div>
          <div style={{ color: '#a8a8ad', fontSize: 14, margin: '6px 0 14px' }}>{score === list.length ? 'Perfect run' : score >= list.length / 2 ? 'Nice thinking' : 'Good try, go again'}</div>
          <button type="button" className="rd-b pri" onClick={restart}>Play again</button>
        </div>
      ) : (
        <div key={i}>
          <div className="rd-q">{r.q}</div>
          {hints > 0 ? (
            <div className="rd-hints">{r.hints.slice(0, hints).map((h, k) => <div className="rd-h" key={k}>{h}</div>)}</div>
          ) : null}
          {shown ? (
            <div className="rd-ans">
              <div className="rd-av">{r.a}</div>
              {r.why ? <div className="rd-aw">{r.why}</div> : null}
            </div>
          ) : null}
          <div className="rd-row">
            {!shown ? (
              <>
                <button type="button" className="rd-b" disabled={hints >= r.hints.length} onClick={() => setHints(hints + 1)}>{r.hints.length ? 'Hint (' + hints + '/' + r.hints.length + ')' : 'No hints'}</button>
                <button type="button" className="rd-b pri" onClick={() => setShown(true)}>Reveal answer</button>
              </>
            ) : (
              <>
                <button type="button" className="rd-b ok" disabled={marked} onClick={() => { setMarked(true); next(true); }}>I got it</button>
                <button type="button" className="rd-b no" disabled={marked} onClick={() => { setMarked(true); next(false); }}>Missed it</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}