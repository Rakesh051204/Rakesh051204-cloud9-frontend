import React from 'react';
import { useIncognito } from '../lib-incognito';
import './incognito.css';

export function IncognitoHome() {
  const [on] = useIncognito();
  if (!on) return null;
  return (
    <div className="incog-home">
      <h1>You’re incognito</h1>
    </div>
  );
}

export function IncognitoNote() {
  const [on] = useIncognito();
  if (!on) return null;
  return <div className="incog-note">Sessions you create won’t save to your history and expire after 24 hours</div>;
}

export function IncognitoStrip() {
  const [on, set] = useIncognito();
  if (!on) return null;
  return (
    <div className="incog-strip">
      <span>You’re incognito.</span>
      <button type="button" onClick={() => set(false)}>Exit incognito</button>
    </div>
  );
}