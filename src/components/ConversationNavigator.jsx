import { useState, useEffect } from 'react';

// ConversationNavigator: right-rail tick minimap + jump popover
// messages: [{ id, role: 'user'|'assistant', content }]
// activeId: id of the message currently in view
// onJump: (id) => void
// hidden: true to hide (e.g. while SourcesPanel is open)
export function ConversationNavigator({ messages, activeId, onJump, hidden }) {
  const [hovered, setHovered] = useState(false);
  const [canvasOpen, setCanvasOpen] = useState(false);
  useEffect(() => {
    const h = (e) => setCanvasOpen(!!e.detail);
    window.addEventListener('stoic-canvas', h);
    return () => window.removeEventListener('stoic-canvas', h);
  }, []);

  if (hidden || canvasOpen) return null;

  const userTurns = messages.filter((m) => m.role === 'user');

  return (
    <div
      className="hidden md:block fixed right-4 z-20"
      style={{ top: '50%', transform: 'translateY(-50%)' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {hovered && (
        <div style={{ position: 'absolute', right: '100%', top: '50%', transform: 'translateY(-50%)', paddingRight: 10 }}>
          <div
            style={{
              width: 300,
              maxHeight: 'min(60vh, 420px)',
              overflowY: 'auto',
              borderRadius: 14,
              border: '1px solid #2a2a2a',
              background: 'rgba(20,20,20,0.96)',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 12px 40px rgba(0,0,0,0.55)',
              padding: '6px 0',
              scrollbarWidth: 'thin', scrollbarColor: '#c9c9c5 transparent',
            }}
          >
            {userTurns.map((m) => (
              <button
                key={m.id}
                onClick={() => onJump && onJump(m.id)}
                title={m.content}
                style={{
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  width: '100%',
                  textAlign: 'left',
                  padding: '8px 14px',
                  fontSize: 13,
                  lineHeight: 1.4,
                  border: 0,
                  cursor: 'pointer',
                  background: m.id === activeId ? '#232323' : 'transparent',
                  color: m.id === activeId ? '#fbbf24' : '#d1d5db',
                }}
                onMouseEnter={(e) => { if (m.id !== activeId) e.currentTarget.style.background = '#1a1a1a'; }}
                onMouseLeave={(e) => { if (m.id !== activeId) e.currentTarget.style.background = 'transparent'; }}
              >
                {m.content || '(attachment)'}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col items-center gap-[3px] pr-0.5" style={{ maxHeight: '70vh', overflow: 'hidden' }}>
        {messages.map((m) => {
          const isUser = m.role === 'user';
          const isActive = m.id === activeId;
          return (
            <button
              key={m.id}
              onClick={() => onJump && onJump(m.id)}
              aria-label={'Jump to ' + (isUser ? 'your message' : 'response')}
              className="p-0.5 group/tick"
            >
              <span
                className={`block rounded-full transition-all ${
                  isActive
                    ? 'bg-white w-4 h-[3px] shadow-[0_0_0_1px_rgba(0,0,0,0.38)]'
                    : isUser
                    ? 'bg-white w-3 h-[3px] shadow-[0_0_0_1px_rgba(0,0,0,0.28)] group-hover/tick:bg-gray-200'
                    : 'bg-white/80 w-3 h-[3px] shadow-[0_0_0_1px_rgba(0,0,0,0.16)] group-hover/tick:bg-gray-200'
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

// useActiveMessageTracking: keeps activeId in sync as the user scrolls.
// Also gives every message a top margin so jumps land below the top bar.
export function useActiveMessageTracking(containerRef, messageRefs, setActiveId) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const pad = () => {
      Object.values(messageRefs.current).forEach((el) => {
        if (el && el.style && el.style.scrollMarginTop !== '96px') el.style.scrollMarginTop = '96px';
      });
    };

    const onScroll = () => {
      let closest = null;
      let closestDist = Infinity;
      Object.entries(messageRefs.current).forEach(([id, el]) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const dist = Math.abs(rect.top - 120);
        if (dist < closestDist) {
          closestDist = dist;
          closest = id;
        }
      });
      if (closest) setActiveId(closest);
    };

    pad();
    const padTimer = setInterval(pad, 600);
    container.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => { clearInterval(padTimer); container.removeEventListener('scroll', onScroll); };
  }, [containerRef, messageRefs, setActiveId]);
}