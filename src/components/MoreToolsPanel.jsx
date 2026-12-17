import { ChevronLeft, Image as ImageIcon, Pencil, Calculator, FileCheck, Briefcase, Gamepad2, Globe, FlaskConical, Atom } from 'lucide-react';

const C = { hover: '#17171A', border: '#232326', text: '#F2F2F0', muted: '#8A8A8E' };

const TOOLS = [
  { id: 'image', label: 'Create an image', Icon: ImageIcon, prompt: 'Create an image of ' },
  { id: 'write', label: 'Write or edit', Icon: Pencil, prompt: 'Help me write: ' },
  { id: 'math', label: 'Math solver', Icon: Calculator, prompt: 'Solve step by step: ' },
  { id: 'resume', label: 'Resume / ATS check', Icon: FileCheck, prompt: 'Check my attached resume: ATS score, mistakes and fixes' },
  { id: 'jobs', label: 'Job search', Icon: Briefcase, prompt: 'Find fresh junior jobs with direct apply links: ' },
  { id: 'game', label: 'Build a game or app', Icon: Gamepad2, prompt: 'Build me a game: ' },
  { id: 'site', label: 'Build a website', Icon: Globe, prompt: 'Build me a website for ' },
  { id: 'bio', label: 'Biology research', Icon: FlaskConical, prompt: 'Biology research: ' },
  { id: 'mol', label: 'Molecule builder', Icon: Atom, prompt: 'Molecule builder: ' },
];

export default function MoreToolsPanel({ onBack, onPick }) {
  return (
    <div>
      <button
        onClick={onBack}
        style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%', padding: '8px 10px', border: 'none', background: 'transparent', color: C.text, fontSize: 14, fontWeight: 600, cursor: 'pointer', textAlign: 'left' }}
      >
        <ChevronLeft size={16} color={C.muted} /> More tools
      </button>
      {TOOLS.map((t) => {
        const Icon = t.Icon;
        return (
          <button
            key={t.id}
            onClick={() => onPick && onPick(t.prompt)}
            style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '8px 10px', borderRadius: 8, border: 'none', background: 'transparent', color: C.text, fontSize: 14, textAlign: 'left', cursor: 'pointer' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = C.hover)}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <Icon size={16} color={C.muted} />
            <span>{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}