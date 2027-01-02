import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import './sidebarResize.js';
import { PanelLeft as __PanelLeft } from 'lucide-react';

export default function Layout({
  children,
  activeTab,
  setActiveTab,
  sessions = [],
  currentSessionId,
  onNewChat,
  onSessionClick,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true); const [peek, setPeek] = useState(false); /* stoic-peek */ useEffect(() => { if (!sidebarOpen) { setPeek(false); return; } if (!peek) return; const mv = (e) => { if (e.clientX > 300) { setPeek(false); setSidebarOpen(false); } }; window.addEventListener('mousemove', mv); return () => window.removeEventListener('mousemove', mv); }, [peek, sidebarOpen]);
  useEffect(() => { const fn = (e) => { const open = !!(e && e.detail); if (open) { if (window.__stoicCanvasOn) { return; } window.__stoicCanvasOn = true; setTimeout(() => setSidebarOpen((cur) => { window.__stoicSbPrev = cur; return cur; }), 120); } else { if (!window.__stoicCanvasOn) return; if (window.__stoicSwapUntil && Date.now() < window.__stoicSwapUntil) return; window.__stoicCanvasOn = false; setSidebarOpen((cur) => (window.__stoicSbPrev === undefined ? cur : window.__stoicSbPrev)); } }; window.addEventListener('stoic-canvas', fn); return () => window.removeEventListener('stoic-canvas', fn); }, []);
  return (
    <div className="relative h-screen w-full bg-black overflow-hidden">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        sessions={sessions}
        currentSessionId={currentSessionId}
        onNewChat={onNewChat}
        onSessionClick={onSessionClick}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
      {!sidebarOpen && (<button type="button" onClick={() => setSidebarOpen(true)} title="Open sidebar" aria-label="Open sidebar" style={{ position: 'fixed', top: 14, left: 14, zIndex: 50, width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8, border: 'none', background: 'transparent', color: '#9ca3af', cursor: 'pointer' }}><__PanelLeft size={18} /></button>)}
      <style>{'@keyframes stoicCanvasIn{from{opacity:0;transform:translateX(32px)}to{opacity:1;transform:none}}'}</style><main
        className={`h-full flex flex-col overflow-y-auto bg-black stoic-smooth transition-[margin-left] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[margin-left] ${
          (sidebarOpen && !peek) ? 'ml-64 stoic-mlw' : 'ml-12'
        }`}
      >
        {children}
      </main>
    </div>
  );
}