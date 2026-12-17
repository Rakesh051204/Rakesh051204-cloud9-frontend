import { useEffect, useState } from 'react';
const KEY = 'stoic-incognito';
export const isIncognito = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
export const setIncognito = (on) => {
  try { on ? sessionStorage.setItem(KEY, '1') : sessionStorage.removeItem(KEY); } catch (e) {}
  document.body.classList.toggle('stoic-incognito', !!on);
  window.dispatchEvent(new CustomEvent('stoic-incognito', { detail: !!on }));
};
export function useIncognito() {
  const [on, setOn] = useState(isIncognito);
  useEffect(() => {
    document.body.classList.toggle('stoic-incognito', on);
    const h = (e) => setOn(!!e.detail);
    window.addEventListener('stoic-incognito', h);
    return () => window.removeEventListener('stoic-incognito', h);
  }, []);
  return [on, setIncognito];
}