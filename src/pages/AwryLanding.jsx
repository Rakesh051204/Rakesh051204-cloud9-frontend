import { useState, useEffect } from 'react';

const BG = '#141413';
const FG = '#ece9e2';
const MUTED = 'rgba(236,233,226,0.6)';
const LINE = 'rgba(255,255,255,0.12)';
const SERIF = "'Iowan Old Style', 'Palatino Linotype', Georgia, serif";
const TILES = [
  ['Website', '#312e81', '#6366f1'], ['Mobile app', '#1e3a8a', '#3b82f6'], ['Video', '#9a3412', '#f59e0b'],
  ['Slides', '#1f2937', '#64748b'], ['Health', '#9f1239', '#fb7185'], ['Wealth', '#713f12', '#facc15'],
];
const BUILD = [
  ['Health care', 'Fitness apps, clinic sites, meal plans and wellness dashboards.'],
  ['Business', 'Business plans, CRMs, invoices, pitch decks and online stores.'],
  ['Wealth', 'Budget trackers, stock dashboards, loan calculators and reports.'],
  ['Mobile apps', 'Describe the app and watch it get built, screen by screen.'],
  ['Websites', 'Portfolios, landing pages and shops, live in minutes.'],
  ['Video and images', 'Short films, promo ads, posters and logos.'],
];
const FOOT = [
  ['Product', ['Search', 'Build', 'Agents', 'Connectors']],
  ['Company', ['About Awry', 'Powered by Stoic', 'Careers', 'Contact']],
  ['Help', ['Support', 'Status', 'Privacy', 'Terms']],
];

const GoogleG = () => (
  <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" /><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z" /><path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" /></svg>
);

export default function AwryLanding({ onContinue }) {
  const [news, setNews] = useState(true);
  const go = (how) => { if (onContinue) onContinue(how); else window.location.href = '/'; };
  useEffect(() => {
    document.title = 'Awry: Sign in or create an account';
    let m = document.querySelector('meta[name="description"]');
    if (!m) { m = document.createElement('meta'); m.setAttribute('name', 'description'); document.head.appendChild(m); }
    m.setAttribute('content', 'Awry, powered by Stoic. Search, build apps, websites, videos and reports with one AI. Log in or create an account.');
  }, []);
  const btn = { width: '100%', padding: '13px 0', borderRadius: 10, fontSize: 15, cursor: 'pointer', fontFamily: 'inherit' };
  return (
    <div style={{ minHeight: '100vh', background: BG, color: FG, fontFamily: "Inter, 'Segoe UI', system-ui, sans-serif", overflowX: 'hidden' }}>
      <style>{'@keyframes awFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}.awT{animation:awFloat 5s ease-in-out infinite}.awL:hover{color:#fff!important}'}</style>
      <div style={{ maxWidth: 1180, margin: '0 auto', padding: '0 28px' }}>
        <nav style={{ display: 'flex', alignItems: 'center', gap: 28, padding: '22px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 'auto' }}>
            <span style={{ width: 28, height: 28, borderRadius: 8, background: '#7C83DB', color: '#0d0d0c', fontWeight: 800, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>A</span>
            <span style={{ fontFamily: SERIF, fontSize: 26 }}>Awry</span>
          </div>
          {['Product', 'Build', 'Pricing'].map((n) => <a key={n} className="awL" href="#build" style={{ color: MUTED, fontSize: 14.5, textDecoration: 'none' }}>{n}</a>)}
          <button onClick={() => go('login')} style={{ border: 'none', background: 'transparent', color: MUTED, fontSize: 14.5, cursor: 'pointer' }}>Login</button>
          <button onClick={() => go('signup')} style={{ border: 'none', background: '#fff', color: '#111', borderRadius: 10, padding: '9px 18px', fontSize: 14.5, fontWeight: 600, cursor: 'pointer' }}>Try Awry</button>
        </nav>

        <section style={{ display: 'flex', flexWrap: 'wrap', gap: 48, alignItems: 'center', padding: '46px 0 70px' }}>
          <div style={{ flex: '1 1 420px', minWidth: 300 }}>
            <h1 style={{ fontFamily: SERIF, fontWeight: 400, fontSize: 'clamp(40px, 6vw, 68px)', lineHeight: 1.05, margin: 0 }}>Ask anything.<br />Build everything.</h1>
            <p style={{ fontFamily: SERIF, color: MUTED, fontSize: 21, margin: '18px 0 30px' }}>One AI to search, think and ship your ideas.</p>
            <div style={{ maxWidth: 440, border: '1px solid ' + LINE, borderRadius: 26, padding: 26, background: 'rgba(255,255,255,0.03)' }}>
              <button onClick={() => go('google')} style={{ ...btn, border: '1px solid ' + LINE, background: 'transparent', color: FG, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}><GoogleG />Continue with Google</button>
              <div style={{ textAlign: 'center', color: MUTED, fontSize: 12, margin: '14px 0' }}>OR</div>
              <button onClick={() => go('email')} style={{ ...btn, border: 'none', background: '#d9d6cf', color: '#141413', fontWeight: 500 }}>Continue with email</button>
              <p style={{ color: MUTED, fontSize: 12, textAlign: 'center', margin: '16px 0 0', lineHeight: 1.5 }}>By continuing, you agree to the Terms and Privacy Policy of Awry, powered by Stoic.</p>
            </div>
          </div>
          <div style={{ flex: '1 1 380px', minWidth: 300 }}>
            <div style={{ borderRadius: 24, padding: 22, background: 'linear-gradient(135deg,#1c1c2e,#2a2540)', border: '1px solid ' + LINE, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {TILES.map(([n, a, b], i) => (
                <div key={n} className="awT" style={{ animationDelay: (i * 0.4) + 's', height: i % 3 === 1 ? 150 : 120, borderRadius: 16, background: 'linear-gradient(135deg,' + a + ',' + b + ')', display: 'flex', alignItems: 'flex-end', padding: 12, fontWeight: 600, fontSize: 14, color: '#fff', boxShadow: '0 12px 28px rgba(0,0,0,0.35)' }}>{n}</div>
              ))}
            </div>
          </div>
        </section>

        <section id="build" style={{ padding: '10px 0 80px' }}>
          <h2 style={{ fontFamily: SERIF, fontWeight: 400, fontSize: 38, margin: '0 0 26px' }}>What you can build</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            {BUILD.map(([n, d]) => (
              <div key={n} style={{ border: '1px solid ' + LINE, borderRadius: 18, padding: 22, background: 'rgba(255,255,255,0.03)' }}>
                <div style={{ fontFamily: SERIF, fontSize: 22, marginBottom: 8 }}>{n}</div>
                <div style={{ color: MUTED, fontSize: 14.5, lineHeight: 1.55 }}>{d}</div>
              </div>
            ))}
          </div>
        </section>

        <footer style={{ borderTop: '1px solid ' + LINE, padding: '40px 0 60px', display: 'flex', flexWrap: 'wrap', gap: 40 }}>
          <div style={{ flex: '1 1 220px' }}>
            <div style={{ fontFamily: SERIF, fontSize: 28, letterSpacing: '0.12em' }}>AWRY</div>
            <div style={{ color: MUTED, fontSize: 13, marginTop: 10 }}>Powered by Stoic</div>
            <div style={{ color: MUTED, fontSize: 12.5, marginTop: 28 }}>{'\u00A9'} 2026 Awry</div>
          </div>
          {FOOT.map(([h, items]) => (
            <div key={h} style={{ flex: '0 1 160px' }}>
              <div style={{ color: MUTED, fontSize: 13, marginBottom: 12 }}>{h}</div>
              {items.map((x) => <div key={x} style={{ fontSize: 14, margin: '9px 0' }}>{x}</div>)}
            </div>
          ))}
        </footer>
      </div>

      {news ? (
        <div style={{ position: 'fixed', right: 22, bottom: 22, width: 'min(440px, 92vw)', border: '1px solid ' + LINE, borderRadius: 18, background: '#1b1b1a', padding: 18, boxShadow: '0 16px 40px rgba(0,0,0,0.5)', zIndex: 50 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: MUTED, fontSize: 13 }}>
            <span>Latest news</span>
            <button onClick={() => setNews(false)} title="Close" style={{ border: '1px solid ' + LINE, background: 'transparent', color: FG, borderRadius: 8, width: 28, height: 28, cursor: 'pointer' }}>{'\u00D7'}</button>
          </div>
          <div style={{ fontFamily: SERIF, fontSize: 22, margin: '10px 0 6px' }}>Awry is now open</div>
          <div style={{ color: MUTED, fontSize: 13.5, lineHeight: 1.5 }}>Search, build apps, websites and videos with one AI. Powered by Stoic.</div>
          <button onClick={() => go('signup')} style={{ marginTop: 12, border: 'none', background: '#fff', color: '#111', borderRadius: 8, padding: '7px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Get started</button>
        </div>
      ) : null}
    </div>
  );
}