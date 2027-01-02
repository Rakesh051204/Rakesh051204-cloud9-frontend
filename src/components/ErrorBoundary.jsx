import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { err: null };
  }
  static getDerivedStateFromError(err) {
    return { err: err };
  }
  componentDidCatch(err, info) {
    console.error('UI crash:', err, info && info.componentStack);
  }
  render() {
    if (!this.state.err) return this.props.children;
    const e = this.state.err;
    const msg = String(e && e.message ? e.message : e);
    const stack = String((e && e.stack) || '').split('\n').slice(0, 8).join('\n');
    const btn = { background: 'transparent', border: '1px solid rgba(255,255,255,.2)', color: '#ececec', borderRadius: 10, padding: '8px 16px', fontSize: 14, cursor: 'pointer', marginRight: 10 };
    return (
      <div style={{ minHeight: '100vh', background: '#000', color: '#ececec', padding: 24, fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ maxWidth: 760, margin: '40px auto' }}>
          <h2 style={{ margin: 0, fontSize: 20 }}>Something broke on this screen</h2>
          <p style={{ color: '#8d8d92', fontSize: 14 }}>Send a screenshot of this box so it can be fixed.</p>
          <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', background: '#111', border: '1px solid rgba(255,255,255,.12)', borderRadius: 12, padding: 14, fontSize: 12.5, color: '#f0a198' }}>{msg + '\n\n' + stack}</pre>
          <button type="button" style={btn} onClick={() => { window.location.href = '/'; }}>Back to home</button>
          <button type="button" style={btn} onClick={() => window.location.reload()}>Reload</button>
        </div>
      </div>
    );
  }
}