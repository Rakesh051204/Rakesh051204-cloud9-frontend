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
  const [sidebarOpen, setSidebarOpen] = useState(true);
  useEffect(() => { const fn = (e) => { const open = !!(e && e.detail); if (open) { if (window.__stoicCanvasOn) { setSidebarOpen(false); return; } window.__stoicCanvasOn = true; setSidebarOpen((cur) => { window.__stoicSbPrev = cur; return false; }); } else { if (!window.__stoicCanvasOn) return; window.__stoicCanvasOn = false; setSidebarOpen((cur) => (window.__stoicSbPrev === undefined ? cur : window.__stoicSbPrev)); } }; window.addEventListener('stoic-canvas', fn); return () => window.removeEventListener('stoic-canvas', fn); }, []);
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
      <main
        className={`h-full flex flex-col overflow-y-auto bg-black transition-all duration-200 ease-in-out ${
          sidebarOpen ? 'ml-64 stoic-mlw' : 'ml-12'
        }`}
      >
        {children}
      </main>
    </div>
  );
}