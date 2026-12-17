import React from "react";

const CSS = `
@keyframes fuIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.fu-wrap { margin-top: 20px; }
.fu-head { display: flex; align-items: center; gap: 8px; color: rgba(255,255,255,.5); font-size: 12.5px; letter-spacing: .05em; margin-bottom: 10px; }
.fu-list { display: flex; flex-direction: column; gap: 8px; }
.fu-item { display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; padding: 11px 14px; border-radius: 14px;
  border: 1px solid rgba(255,255,255,.08); background: rgba(255,255,255,.02); color: rgba(255,255,255,.82);
  font-size: 14.5px; line-height: 1.4; cursor: pointer; opacity: 0; animation: fuIn .35s ease forwards;
  transition: background .18s ease, border-color .18s ease, transform .18s ease, color .18s ease; }
.fu-item:hover { background: rgba(124,131,219,.10); border-color: rgba(124,131,219,.5); color: #fff; transform: translateX(4px); }
.fu-item:active { transform: scale(.985); }
.fu-ico { flex-shrink: 0; width: 22px; height: 22px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;
  border: 1px solid rgba(255,255,255,.16); color: rgba(255,255,255,.5); transition: all .18s ease; }
.fu-item:hover .fu-ico { background: #7C83DB; border-color: #7C83DB; color: #0d0d0c; }
.fu-txt { flex: 1; min-width: 0; }
.fu-go { flex-shrink: 0; opacity: 0; transform: translateX(-6px); transition: all .18s ease; color: #7C83DB; display: inline-flex; }
.fu-item:hover .fu-go { opacity: 1; transform: none; }
`;

const textOf = (it) => (typeof it === "string" ? it : (it && (it.text || it.question || it.title || it.label)) || "");

export default function FollowUpsFancy({ items = [], onClick }) {
  const list = (items || []).filter((it) => textOf(it));
  if (!list.length) return null;
  return (
    <div className="fu-wrap">
      <style>{CSS}</style>
      <div className="fu-head">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#7C83DB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
        </svg>
        <span>Keep exploring</span>
      </div>
      <div className="fu-list">
        {list.map((it, i) => (
          <button key={i} className="fu-item" style={{ animationDelay: (i * 70) + "ms" }}
            onClick={() => onClick && onClick(it)}>
            <span className="fu-ico">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 10l5 5-5 5" />
                <path d="M4 4v7a4 4 0 0 0 4 4h12" />
              </svg>
            </span>
            <span className="fu-txt">{textOf(it)}</span>
            <span className="fu-go">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}