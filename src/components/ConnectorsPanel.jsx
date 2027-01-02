import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import * as Si from 'react-icons/si';
import { connectorsApi } from '../api/connectors';
import BrandLogo from './BrandLogo';

const C = { hover: '#17171A', border: '#232326', text: '#F2F2F0', muted: '#8A8A8E', periwinkle: '#7C83DB' };

function SlackLogo({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 122.8 122.8">
      <path d="M25.8,77.6c0,7.1-5.8,12.9-12.9,12.9C5.8,90.5,0,84.7,0,77.6c0-7.1,5.8-12.9,12.9-12.9h12.9V77.6z" fill="#E01E5A"/>
      <path d="M32.3,77.6c0-7.1,5.8-12.9,12.9-12.9c7.1,0,12.9,5.8,12.9,12.9v32.3c0,7.1-5.8,12.9-12.9,12.9c-7.1,0-12.9-5.8-12.9-12.9V77.6z" fill="#E01E5A"/>
      <path d="M45.2,25.8c-7.1,0-12.9-5.8-12.9-12.9C32.3,5.8,38.1,0,45.2,0c7.1,0,12.9,5.8,12.9,12.9v12.9H45.2z" fill="#36C5F0"/>
      <path d="M45.2,32.3c7.1,0,12.9,5.8,12.9,12.9c0,7.1-5.8,12.9-12.9,12.9H12.9C5.8,58.1,0,52.3,0,45.2c0-7.1,5.8-12.9,12.9-12.9H45.2z" fill="#36C5F0"/>
      <path d="M97,45.2c0-7.1,5.8-12.9,12.9-12.9c7.1,0,12.9,5.8,12.9,12.9c0,7.1-5.8,12.9-12.9,12.9H97V45.2z" fill="#2EB67D"/>
      <path d="M90.5,45.2c0,7.1-5.8,12.9-12.9,12.9c-7.1,0-12.9-5.8-12.9-12.9V12.9C64.7,5.8,70.5,0,77.6,0c7.1,0,12.9,5.8,12.9,12.9V45.2z" fill="#2EB67D"/>
      <path d="M77.6,97c7.1,0,12.9,5.8,12.9,12.9c0,7.1-5.8,12.9-12.9,12.9c-7.1,0-12.9-5.8-12.9-12.9V97H77.6z" fill="#ECB22E"/>
      <path d="M77.6,90.5c-7.1,0-12.9-5.8-12.9-12.9c0-7.1,5.8-12.9,12.9-12.9h32.3c7.1,0,12.9,5.8,12.9,12.9c0,7.1-5.8,12.9-12.9,12.9H77.6z" fill="#ECB22E"/>
    </svg>
  );
}

const APPS = [
  { id: 'github', name: 'GitHub', desc: 'Repos, issues, pull requests', Icon: FaGithub, color: '#F2F2F0', live: true },
  { id: 'notion', name: 'Notion', desc: 'Docs, tasks, databases', Icon: Si.SiNotion, color: '#F2F2F0', live: true },
  { id: 'slack', name: 'Slack', desc: 'Channels, threads, messages', Icon: SlackLogo, color: null, live: true },
  { id: 'gmail', name: 'Gmail', desc: 'Draft replies, search inbox', Icon: Si.SiGmail, color: '#EA4335', domain: 'mail.google.com', live: true, provider: 'google' },
  { id: 'drive', name: 'Google Drive', desc: 'Search your files', Icon: Si.SiGoogledrive, color: '#4285F4', domain: 'drive.google.com', live: true, provider: 'google' },
  { id: 'calendar', name: 'Google Calendar', desc: 'Events and reminders', Icon: Si.SiGooglecalendar, color: '#4285F4', domain: 'calendar.google.com', live: true, provider: 'google' },
];

function Toggle({ on, disabled, onClick }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-pressed={on}
      style={{
        width: 34, height: 20, borderRadius: 10, border: 'none', padding: 0, position: 'relative', flexShrink: 0,
        cursor: disabled ? 'not-allowed' : 'pointer', background: on ? C.periwinkle : '#2c2c2f', opacity: disabled ? 0.4 : 1,
        transition: 'background 160ms ease',
      }}
    >
      <span style={{ position: 'absolute', top: 2, left: on ? 16 : 2, width: 16, height: 16, borderRadius: '50%', background: '#fff', transition: 'left 160ms ease' }} />
    </button>
  );
}

export default function ConnectorsPanel({ onBack }) {
  const [status, setStatus] = useState({});
  const [busy, setBusy] = useState(null);
  const [err, setErr] = useState('');

  const refresh = useCallback(async () => {
    try {
      const { connectors } = await connectorsApi.list();
      const m = {};
      (connectors || []).forEach((c) => { m[c.provider] = c; });
      setStatus(m);
      setErr('');
    } catch (e) {
      setErr('Could not reach the backend');
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const toggle = async (a) => {
    const key = a.provider || a.id;
    const on = !!(status[key] && status[key].connected);
    setBusy(a.id);
    if (!on) {
      if (a.id === 'github') connectorsApi.connectGithub();
      else if (a.id === 'notion') connectorsApi.connectNotion();
      else if (a.id === 'slack') connectorsApi.connectSlack();
      else if (key === 'google') connectorsApi.connectGoogle();
      return;
    }
    try { await connectorsApi.disconnect(key); await refresh(); }
    catch (e) { setErr("Couldn't disconnect " + a.name); }
    setBusy(null);
  };

  return (
    <div>
      <button
        onClick={onBack}
        style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%', padding: '8px 10px', border: 'none', background: 'transparent', color: C.text, fontSize: 14, fontWeight: 600, cursor: 'pointer', textAlign: 'left' }}
      >
        <ChevronLeft size={16} color={C.muted} /> Connectors
      </button>
      {err && <div style={{ fontSize: 12, color: '#e07a5f', padding: '2px 10px 6px' }}>{err}</div>}
      {APPS.map((a) => {
        const s = status[a.provider || a.id] || {};
        const on = !!s.connected;
        const Icon = a.Icon;
        return (
          <div
            key={a.id}
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 8 }}
            onMouseEnter={(e) => (e.currentTarget.style.background = C.hover)}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <div style={{ width: 30, height: 30, borderRadius: 8, background: '#1c1c1f', border: '1px solid ' + C.border, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {a.domain ? <BrandLogo domain={a.domain} Fallback={Icon} size={19} color={a.color || undefined} /> : Icon ? <Icon size={17} color={a.color || undefined} /> : <span style={{ color: C.muted, fontWeight: 600 }}>{a.name[0]}</span>}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13.5, color: C.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.name}</div>
              <div style={{ fontSize: 11.5, color: C.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {on && s.providerUsername ? 'Connected as ' + s.providerUsername : a.live ? a.desc : 'Coming soon'}
              </div>
            </div>
            <Toggle on={on} disabled={!a.live || busy === a.id} onClick={() => toggle(a)} />
          </div>
        );
      })}
    </div>
  );
}