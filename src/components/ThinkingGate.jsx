import React from 'react';

export default function ThinkingGate({ Panel, ...props }) {
  let txt = '';
  try { txt = JSON.stringify(props.steps || []); } catch (e) { txt = ''; }
  const hasWeb = (Array.isArray(props.sources) && props.sources.length > 0) || /search|browsing|reading|image|composition|prompt|rephras|final touches|understanding|planning|sketch|colors|generating/i.test(txt);
  if (!hasWeb || !Panel) return null;
  return <Panel {...props} />;
}