import { useState } from 'react';
import { X, Check, Sparkles, Zap, Flame, Ghost, Brain, Rocket } from 'lucide-react';

const FACES = [
  { id: 'fox', icon: Sparkles, bg: 'from-[#3b2a7a] to-[#1b1538]', img: '/awry.png' },
  { id: 'spark',  icon: Sparkles, bg: 'from-violet-500 to-fuchsia-500' },
  { id: 'bolt',   icon: Zap,      bg: 'from-yellow-400 to-orange-500' },
  { id: 'flame',  icon: Flame,    bg: 'from-red-500 to-orange-400' },
  { id: 'ghost',  icon: Ghost,    bg: 'from-slate-500 to-slate-300' },
  { id: 'brain',  icon: Brain,    bg: 'from-emerald-500 to-teal-400' },
  { id: 'rocket', icon: Rocket,   bg: 'from-blue-500 to-cyan-400' },
];

const SKILLS = [
  { id: 'ads',    label: 'Ads',        desc: 'Headline, copy and visual for a product' },
  { id: 'images', label: 'Images',     desc: 'Generate images from a prompt' },
  { id: 'apps',   label: 'App UI',     desc: 'Design the look and face of an app' },
  { id: 'posters',label: 'Posters',    desc: 'Social posts, banners, flyers' },
  { id: 'copy',   label: 'Copywriting',desc: 'Taglines, captions, product text' },
];

const STEPS = ['Name', 'Face', 'Builds', 'Review'];

export default function AgentCreator({ onClose, onSave }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('Awry');
  const [faceId, setFaceId] = useState('fox');
  const [skills, setSkills] = useState(['ads', 'images']);
  const [saving, setSaving] = useState(false);

  const face = FACES.find((f) => f.id === faceId);
  const FaceIcon = face.icon;
  const toggle = (id) =>
    setSkills((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const canNext = step === 0 ? name.trim().length > 0 : step === 2 ? skills.length > 0 : true;

  const finish = async () => {
    setSaving(true);
    await onSave({ name: name.trim(), face: faceId, skills });
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-2xl max-w-lg w-full border border-border shadow-soft p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-xl sm:text-2xl font-serif font-semibold text-primary">Create your agent</h3>
          <button onClick={onClose} className="text-secondary hover:text-primary"><X size={24} /></button>
        </div>

        {/* progress */}
        <div className="flex items-center gap-2 mb-6">
          {STEPS.map((s, i) => (
            <div key={s} className="flex-1">
              <div className={`h-1 rounded-full ${i <= step ? 'bg-accent' : 'bg-border'}`} />
              <p className={`mt-1 text-xs ${i === step ? 'text-primary' : 'text-secondary'}`}>{s}</p>
            </div>
          ))}
        </div>

        <div className="flex justify-center mb-6">
          <div className={`w-20 h-20 overflow-hidden rounded-full bg-gradient-to-br ${face.bg} flex items-center justify-center shadow-soft`}>
            {face.img ? <img src={face.img} alt="" className="w-full h-full object-contain p-1" /> : <FaceIcon size={34} className="text-white" />}
          </div>
        </div>

        {step === 0 && (
          <div>
            <label className="block text-sm font-medium text-secondary mb-1">Agent name</label>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Awry"
              className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-primary outline-none focus:ring-2 focus:ring-accent/30"
            />
          </div>
        )}

        {step === 1 && (
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {FACES.map((f) => {
              const I = f.icon;
              return (
                <button
                  key={f.id}
                  onClick={() => setFaceId(f.id)}
                  className={`aspect-square overflow-hidden rounded-xl bg-gradient-to-br ${f.bg} flex items-center justify-center border-2 ${faceId === f.id ? 'border-white' : 'border-transparent'}`}
                >
                  {f.img ? <img src={f.img} alt="" className="w-full h-full object-contain p-1" /> : <I size={24} className="text-white" />}
                </button>
              );
            })}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-2">
            {SKILLS.map((s) => {
              const on = skills.includes(s.id);
              return (
                <button
                  key={s.id}
                  onClick={() => toggle(s.id)}
                  className={`w-full flex items-center justify-between text-left px-4 py-3 rounded-xl border ${on ? 'border-accent bg-accent/10' : 'border-border bg-background'}`}
                >
                  <div>
                    <p className="text-primary font-medium text-sm">{s.label}</p>
                    <p className="text-secondary text-xs">{s.desc}</p>
                  </div>
                  {on && <Check size={18} className="text-accent" />}
                </button>
              );
            })}
          </div>
        )}

        {step === 3 && (
          <div className="text-center">
            <p className="text-primary text-xl font-semibold">{name.trim()}</p>
            <p className="text-secondary text-sm mt-1">
              Builds: {skills.map((id) => SKILLS.find((s) => s.id === id)?.label).join(', ')}
            </p>
          </div>
        )}

        <div className="flex justify-between mt-7">
          <button
            onClick={() => (step === 0 ? onClose() : setStep(step - 1))}
            className="px-4 py-2 text-sm text-secondary hover:text-primary"
          >
            {step === 0 ? 'Cancel' : 'Back'}
          </button>
          {step < 3 ? (
            <button
              disabled={!canNext}
              onClick={() => setStep(step + 1)}
              className="px-6 py-2 bg-accent text-white rounded-lg font-medium hover:bg-accent/80 disabled:opacity-40"
            >
              Next
            </button>
          ) : (
            <button
              disabled={saving}
              onClick={finish}
              className="px-6 py-2 bg-accent text-white rounded-lg font-medium hover:bg-accent/80 disabled:opacity-40"
            >
              {saving ? 'Creating...' : 'Create'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}