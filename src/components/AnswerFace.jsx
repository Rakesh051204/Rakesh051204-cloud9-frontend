import React, { useEffect, useRef, useState } from 'react';
import StoicFace from './StoicFace.jsx';

export default function AnswerFace({ streaming }) {
  const [mood, setMood] = useState(streaming ? 'talk' : '');
  const was = useRef(!!streaming);
  useEffect(() => {
    if (streaming) { was.current = true; setMood('talk'); return undefined; }
    if (!was.current) { setMood(''); return undefined; }
    setMood('happy');
    const t = setTimeout(() => { setMood(''); was.current = false; }, 2600);
    return () => clearTimeout(t);
  }, [streaming]);
  if (!mood) return null;
  return <div style={{ margin: '0 0 8px', height: 40 }}><StoicFace mood={mood} size={36} /></div>;
}