export default function AwryBadge({ size = 12, style }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: size, color: 'rgba(128,128,128,0.95)', ...style }}>
      <span style={{ width: size + 3, height: size + 3, borderRadius: Math.round((size + 3) * 0.3), background: '#7C83DB33', color: '#7C83DB', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: size - 2, fontWeight: 800, lineHeight: 1 }}>A</span>
      <span>Powered by <b style={{ fontWeight: 700, letterSpacing: '0.03em' }}>Awry</b></span>
    </span>
  );
}