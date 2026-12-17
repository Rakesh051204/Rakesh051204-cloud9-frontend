import React, { useState } from 'react';

const isInverted = () => { try { return [document.documentElement, document.body].some((el) => /invert/.test(getComputedStyle(el).filter || '')); } catch (e) { return false; } };

const Ic = ({ d, children, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{d ? <path d={d} /> : children}</svg>
);

export default function IncognitoHome({ onSend, model = '', onVoice }) {
  const inv = isInverted();
  const C = (hex) => (inv ? '#' + (0xffffff - parseInt(hex.slice(1), 16)).toString(16).padStart(6, '0') : hex);
  const [text, setText] = useState('');
  const [mode, setMode] = useState('search');
  const submit = () => { const v = text.trim(); if (!v) return; onSend && onSend(v); setText(''); };
  const css = [
    '.ih-box{max-width:640px;margin:0 auto;padding:16px 18px 12px;text-align:left;background:' + C('#ffffff') + ';border:1px dashed ' + C('#2b2b2a') + ';border-radius:20px;box-sizing:border-box}',
    '.ih-box:focus-within{border-style:solid}',
    '.ih-input{width:100%;border:0;outline:0;background:transparent;font-size:16px;color:' + C('#1a1a19') + ';padding:2px 0 22px;box-sizing:border-box}',
    '.ih-input::placeholder{color:' + C('#8a8a86') + '}',
    '.ih-bar{display:flex;align-items:center;gap:8px}',
    '.ih-spacer{flex:1}',
    '.ih-ic{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border:0;border-radius:8px;background:transparent;color:' + C('#5f5f5c') + ';cursor:pointer}',
    '.ih-ic:hover{background:' + C('#f0f0ee') + '}',
    '.ih-seg{display:inline-flex;padding:3px;border-radius:999px;background:' + C('#eceeee') + '}',
    '.ih-seg button{display:inline-flex;align-items:center;gap:6px;border:1px solid transparent;border-radius:999px;background:transparent;padding:5px 12px;font-size:14px;color:' + C('#5f5f5c') + ';cursor:pointer}',
    '.ih-seg button.on{background:' + C('#ffffff') + ';border-color:' + C('#dcdcd8') + ';color:' + C('#1a1a19') + '}',
    '.ih-model{display:inline-flex;align-items:center;gap:4px;font-size:14px;color:' + C('#5f5f5c') + ';padding:0 6px;cursor:default}',
    '.ih-send{width:32px;height:32px;border-radius:50%;border:0;background:' + C('#232323') + ';color:' + C('#ffffff') + ';display:inline-flex;align-items:center;justify-content:center;cursor:pointer}'
  ].join('');
  return (
    <div className="ih-box">
      <style>{css}</style>
      <input
        className="ih-input"
        autoFocus
        value={text}
        placeholder="Type @ for connectors"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } }}
      />
      <div className="ih-bar">
        <button type="button" className="ih-ic" aria-label="Add"><Ic d="M12 5v14M5 12h14" size={18} /></button>
        <div className="ih-seg">
          <button type="button" className={mode === 'search' ? 'on' : ''} onClick={() => setMode('search')}>
            <Ic size={14}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></Ic>Search
          </button>
          <button type="button" className={mode === 'computer' ? 'on' : ''} onClick={() => setMode('computer')}>
            <Ic size={14}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></Ic>Computer
          </button>
        </div>
        <span className="ih-spacer" />
        <span className="ih-model">Model<Ic d="M6 9l6 6 6-6" size={13} /></span>
        <button type="button" className="ih-ic" aria-label="Dictate"><Ic size={16}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></Ic></button>
        <button type="button" className="ih-send" aria-label={text.trim() ? 'Send' : 'Voice mode'} onClick={() => (text.trim() ? submit() : onVoice && onVoice())}>
          {text.trim() ? <Ic d="M12 19V5M5 12l7-7 7 7" size={16} /> : <Ic d="M5 10v4M9 7v10M13 4v16M17 8v8M21 11v2" size={16} />}
        </button>
      </div>
    </div>
  );
}