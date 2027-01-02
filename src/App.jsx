import { useState, useEffect } from 'react';
import { supabase } from './lib/supabaseClient';
import Layout from './components/Layout';
import Home from './pages/Home';
import Discover from './pages/Discover';
import Agent from './pages/Agent';
import Plugins from './pages/Plugins';
import Scheduled from './pages/Scheduled';
import Library from './pages/Library';
import Projects from './pages/Projects';
import { ScheduledPage, ArtefactsPage, ProjectsView } from './components/StoicPages';
import InlineLogin from './components/InlineLogin';

export default function App() {
  const [activeTab, setActiveTab] = useState('checking');
  const [chatKey, setChatKey] = useState(0); const [newChatTick, setNewChatTick] = useState(0);
  const [session, setSession] = useState(null);
  const [openSession, setOpenSession] = useState(null);
  const [activeSessionId, setActiveSessionId] = useState(null);
  useEffect(() => { /* CHECKING-FALLBACK */ const t = setTimeout(() => setActiveTab(p => (p === 'checking' ? 'new-task' : p)), 2500); return () => clearTimeout(t); }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setActiveTab(p => (p === 'checking' || p === 'login' || (!session && !import.meta.env.DEV)) ? ((session || import.meta.env.DEV) ? 'new-task' : 'login') : p);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setActiveTab(p => (p === 'checking' || p === 'login' || (!session && !import.meta.env.DEV)) ? ((session || import.meta.env.DEV) ? 'new-task' : 'login') : p);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const handleSessionOpen = (id) => {
    setOpenSession({ id, n: Date.now() });
    setActiveTab('new-task');
  };

  const handleNewChat = () => {
    setOpenSession(null);
    setNewChatTick(t => t + 1); try { localStorage.removeItem('stoic_last_session'); } catch (e) {}
    setActiveTab('new-task');
  };

  const handleLoginSuccess = () => {
    setActiveTab('new-task');
  };

  const renderContent = () => {
    if (activeTab === 'checking') return null;
    switch (activeTab) {
      case 'login':
        return <InlineLogin onSuccess={handleLoginSuccess} />;
      case 'discover':
        return <Discover />;
      case 'agent':
        return <Agent />;
      case 'plugins':
        return <Plugins />;
      case 'scheduled':
        return <ScheduledPage />;
      case 'scheduled-old':
        return <Scheduled />;
      case 'artefacts':
        return <ArtefactsPage />;
      case 'library':
        return <Library />;
      case 'projects':
        return <ProjectsView />;
      case 'buildtools':
        return <Projects />;
      default:
        return <Home newChatTick={newChatTick} onNewChat={handleNewChat} openSession={openSession} onSessionChange={setActiveSessionId} />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} onNewChat={handleNewChat} onSessionClick={handleSessionOpen} currentSessionId={activeSessionId}>
      {renderContent()}
    </Layout>
  );
}
