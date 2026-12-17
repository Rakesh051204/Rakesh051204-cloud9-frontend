import { useState, useEffect } from 'react';
import { Plus, Trash2, MessageCircle, Settings, X } from 'lucide-react';
import AgentCreator from '../components/AgentCreator';
import AwryLanding from '../components/AwryLanding';
import Mascot, { MASCOT_KINDS, kindFor } from '../components/Mascots';

const API_BASE = 'http://localhost:3001';
const EMPTY = { name: '', instructions: '', tools: '', deployment: '' };

export default function Agent() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showWizard, setShowWizard] = useState(false);
  const [editingAgent, setEditingAgent] = useState(null);
  const [formData, setFormData] = useState(EMPTY);

  const sessionId = localStorage.getItem('stoic_session_id') || 'anonymous';

  const fetchAgents = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/agents?sessionId=${sessionId}`);
      const data = await res.json();
      setAgents(data.agents || []);
    } catch (error) {
      console.error('Failed to fetch agents:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAgents();
    const t = setTimeout(() => setReady(true), 700);
    return () => clearTimeout(t);
  }, []);

  const handleSaveAgent = async () => {
    if (!formData.name.trim()) { alert('Agent name is required.'); return; }
    const method = editingAgent ? 'PUT' : 'POST';
    const url = editingAgent ? `${API_BASE}/agents/${editingAgent.id}` : `${API_BASE}/agents`;
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          instructions: formData.instructions.trim(),
          tools: formData.tools.split(',').map((t) => t.trim()).filter(Boolean),
          deployment: formData.deployment.trim(),
          sessionId,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        await fetchAgents();
        setShowModal(false);
        setEditingAgent(null);
        setFormData(EMPTY);
      } else {
        alert(`Error: ${data.error || 'Something went wrong'}`);
      }
    } catch (error) {
      console.error('Save agent error:', error);
      alert('Failed to save agent.');
    }
  };

  const saveFromWizard = async ({ name, face, skills }) => {
    const labels = { ads: 'advertisements', images: 'images', apps: 'app UI designs', posters: 'posters', copy: 'marketing copy' };
    const instructions = `You are ${name}, a creative agent that builds ${skills.map((s) => labels[s] || s).join(', ')}. Be bold, visual and direct. Ask for product, audience and style before you build.`;
    try {
      const res = await fetch(`${API_BASE}/agents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, instructions, tools: skills, deployment: '', face, sessionId }),
      });
      if (res.ok) {
        await fetchAgents();
        setShowWizard(false);
      } else {
        const data = await res.json().catch(() => ({}));
        alert(`Error: ${data.error || 'Something went wrong'}`);
      }
    } catch (e) {
      console.error(e);
      alert('Failed to create agent.');
    }
  };

  const handleDeleteAgent = async (id) => {
    if (!confirm('Delete this agent?')) return;
    try {
      await fetch(`${API_BASE}/agents/${id}?sessionId=${sessionId}`, { method: 'DELETE' });
      await fetchAgents();
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete agent.');
    }
  };

  const handleChatWithAgent = (agent) => {
    localStorage.setItem('stoic_selected_agent', JSON.stringify({ id: agent.id, name: agent.name }));
    window.location.href = '/';
  };

  const chatWithAwry = () => {
    localStorage.setItem('stoic_selected_agent', JSON.stringify({ id: 'awry', name: 'Awry' }));
    window.location.href = '/';
  };

  const openEditModal = (agent) => {
    setEditingAgent(agent);
    setFormData({
      name: agent.name || '',
      instructions: agent.instructions || '',
      tools: (agent.tools || []).join(', '),
      deployment: agent.deployment || '',
    });
    setShowModal(true);
  };

  const inputCls = 'w-full bg-background border border-border rounded-lg px-4 py-2.5 text-primary placeholder-secondary/70 outline-none focus:ring-2 focus:ring-accent/30';

  return (
    <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 py-10">
      <AwryLanding ready={ready} onChat={chatWithAwry} onCreate={() => setShowWizard(true)} />

      <h2 className="mt-14 mb-4 text-lg font-semibold text-primary">Your agents</h2>

      {loading ? (
        <div className="flex justify-center py-12 gap-2">
          <span className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
          <span className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
          <span className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
        </div>
      ) : agents.length === 0 ? (
        <div className="text-center py-12 bg-surface border border-border rounded-xl px-4">
          <Mascot kind="owl" size={52} className="mx-auto mb-3 opacity-60" />
          <p className="text-secondary">No agents yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {agents.map((agent) => (
            <div key={agent.id} className="bg-surface border border-border rounded-xl p-4 shadow-card hover:shadow-soft transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <Mascot kind={kindFor(agent.name)} size={34} />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-primary">{agent.name}</h3>
                    <p className="text-xs text-secondary">Created {new Date(agent.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => handleChatWithAgent(agent)} className="p-1.5 rounded-lg hover:bg-surface-hover text-secondary hover:text-primary" title="Chat with this agent"><MessageCircle size={17} /></button>
                  <button onClick={() => openEditModal(agent)} className="p-1.5 rounded-lg hover:bg-surface-hover text-secondary hover:text-primary" title="Edit agent"><Settings size={17} /></button>
                  <button onClick={() => handleDeleteAgent(agent.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-secondary hover:text-red-500" title="Delete agent"><Trash2 size={17} /></button>
                </div>
              </div>
              {agent.instructions && (
                <div className="mt-3 text-sm text-secondary/80 line-clamp-2 bg-background p-2 rounded-lg border border-border/50">{agent.instructions}</div>
              )}
              {agent.tools && agent.tools.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {agent.tools.map((tool, i) => (
                    <span key={i} className="text-xs px-2 py-0.5 bg-accent/10 text-accent rounded-full">{tool}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showWizard && <AgentCreator onClose={() => setShowWizard(false)} onSave={saveFromWizard} />}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface rounded-2xl max-w-md w-full border border-border shadow-soft p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl sm:text-2xl font-serif font-semibold text-primary">Edit Agent</h3>
              <button onClick={() => setShowModal(false)} className="text-secondary hover:text-primary"><X size={24} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary mb-1">Agent Name *</label>
                <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary mb-1">Instructions (Personality & Role)</label>
                <textarea value={formData.instructions} onChange={(e) => setFormData({ ...formData, instructions: e.target.value })} rows={4} className={inputCls + ' resize-none'} />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary mb-1">Tools (comma separated)</label>
                <input type="text" value={formData.tools} onChange={(e) => setFormData({ ...formData, tools: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary mb-1">Deployment (optional)</label>
                <input type="text" value={formData.deployment} onChange={(e) => setFormData({ ...formData, deployment: e.target.value })} className={inputCls} />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-secondary hover:text-primary">Cancel</button>
              <button onClick={handleSaveAgent} className="px-6 py-2 bg-accent text-white rounded-lg font-medium hover:bg-accent/80">Update</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}