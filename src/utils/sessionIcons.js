import {
  MessageSquare, Search, Code2, Mic, EyeOff, Sparkles, FileText,
  Film, Gamepad2, Box, LayoutGrid, Image as ImageIcon, Globe,
  Briefcase, Mail, Newspaper, Calculator, FlaskConical, HeartPulse,
  Dumbbell, TrendingUp, Music, Trophy, Plane, Cloud, Utensils,
  Languages, BookOpen, GraduationCap, Rocket, Calendar,
} from "lucide-react";

const INK = "#C8C8C8";
const DIM = "#8E8E8E";

const RULES = [
  [/\b(film|films|movie|movies|video|videos|animation|screenplay|trailer|cinema)\b/, Film],
  [/\b(game|games|racing|snake|tetris|flappy|platformer|chess|puzzle)\b/, Gamepad2],
  [/(\b3d\b|three\.?js)/, Box],
  [/\b(app|calculator|timer|stopwatch|countdown|to-?do|quiz|converter|tracker|dashboard)\b/, LayoutGrid],
  [/\b(website|portfolio|landing|webpage|html)\b/, Globe],
  [/\b(image|images|photo|photos|picture|pictures|logo|wallpaper|poster)\b/, ImageIcon],
  [/\b(job|jobs|resume|cv|career|interview|hiring|ats)\b/, Briefcase],
  [/\b(email|mail|gmail|inbox)\b/, Mail],
  [/\b(news|headlines)\b/, Newspaper],
  [/\b(math|equation|calculate|algebra|solve|integral|derivative)\b/, Calculator],
  [/\b(biology|chemistry|molecule|dna|virus|cancer|physics|atom|science)\b/, FlaskConical],
  [/\b(health|medical|medicine|doctor|disease|symptom)\b/, HeartPulse],
  [/\b(workout|gym|fitness|diet|exercise|yoga)\b/, Dumbbell],
  [/\b(stock|stocks|crypto|finance|startup|invest|investor|revenue|budget)\b/, TrendingUp],
  [/\b(music|song|songs|lyrics|album|singer)\b/, Music],
  [/\b(cricket|football|soccer|nba|ipl|score|sport|sports)\b/, Trophy],
  [/\b(travel|trip|flight|hotel)\b/, Plane],
  [/\b(weather|temperature|rain|forecast)\b/, Cloud],
  [/\b(recipe|cook|cooking|food)\b/, Utensils],
  [/\b(translate|translation|language)\b/, Languages],
  [/\b(poem|story|essay|novel|book)\b/, BookOpen],
  [/\b(study|learn|lesson|teach|exam)\b/, GraduationCap],
  [/\b(space|rocket|planet|astronaut)\b/, Rocket],
  [/\b(plan|schedule|calendar|reminder)\b/, Calendar],
  [/\b(code|debug|bug|function|script|api|backend|frontend)\b/, Code2],
  [/\b(search|research|discover|who is|what is)\b/, Search],
  [/\b(voice|audio|call)\b/, Mic],
  [/\b(doc|report|write|letter)\b/, FileText],
];

export function getSessionIcon(session = {}) {
  if (session.incognito) return { Icon: EyeOff, color: INK };
  const key = (session.type || session.mode || session.category || "").toString().toLowerCase();
  const title = (session.title || "").toLowerCase();
  const both = key + " " + title;
  for (const [re, Icon] of RULES) {
    if (re.test(both)) return { Icon, color: INK };
  }
  if (session.is_favorite) return { Icon: Sparkles, color: INK };
  return { Icon: MessageSquare, color: DIM };
}