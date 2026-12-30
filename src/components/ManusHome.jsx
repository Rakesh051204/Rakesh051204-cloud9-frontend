import { useState, useRef, useEffect } from 'react';
import { KindIcon } from './CanvasIcons';

const FG = '#e8e8e4';
const MUTED = 'rgba(255,255,255,0.55)';
const LINE = 'rgba(255,255,255,0.10)';

const MOTIF = {
  film: <><rect x="36" y="38" width="128" height="72" rx="8" fill="rgba(0,0,0,0.28)" /><path d="M93 62l28 14-28 14z" fill="rgba(255,255,255,0.92)" /><g fill="rgba(255,255,255,0.35)">{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={44 + i * 20} y="42" width="8" height="5" rx="1.5" />)}</g></>,
  orb: <><circle cx="100" cy="70" r="38" fill="rgba(255,255,255,0.18)" /><circle cx="100" cy="70" r="22" fill="rgba(255,255,255,0.35)" /><circle cx="140" cy="38" r="8" fill="rgba(255,255,255,0.5)" /></>,
  bars: <g fill="rgba(255,255,255,0.45)">{[30, 52, 38, 70, 56].map((h, i) => <rect key={i} x={44 + i * 24} y={110 - h} width="16" height={h} rx="4" />)}</g>,
  site: <><rect x="30" y="30" width="140" height="82" rx="8" fill="rgba(0,0,0,0.28)" /><circle cx="42" cy="40" r="2.5" fill="rgba(255,255,255,0.6)" /><circle cx="51" cy="40" r="2.5" fill="rgba(255,255,255,0.6)" /><rect x="42" y="56" width="70" height="8" rx="4" fill="rgba(255,255,255,0.8)" /><rect x="42" y="70" width="52" height="5" rx="2.5" fill="rgba(255,255,255,0.45)" /><rect x="42" y="88" width="30" height="12" rx="6" fill="rgba(255,255,255,0.9)" /><rect x="122" y="52" width="38" height="48" rx="6" fill="rgba(255,255,255,0.25)" /></>,
  slides: <><rect x="48" y="44" width="116" height="70" rx="8" fill="rgba(255,255,255,0.18)" /><rect x="36" y="32" width="116" height="70" rx="8" fill="rgba(0,0,0,0.3)" /><rect x="48" y="46" width="56" height="7" rx="3.5" fill="rgba(255,255,255,0.85)" /><rect x="48" y="60" width="86" height="5" rx="2.5" fill="rgba(255,255,255,0.45)" /><rect x="48" y="72" width="70" height="5" rx="2.5" fill="rgba(255,255,255,0.45)" /></>,
  poster: <><rect x="62" y="22" width="76" height="100" rx="6" fill="rgba(0,0,0,0.28)" /><circle cx="100" cy="58" r="18" fill="rgba(255,255,255,0.8)" /><rect x="74" y="88" width="52" height="6" rx="3" fill="rgba(255,255,255,0.85)" /><rect x="82" y="100" width="36" height="4" rx="2" fill="rgba(255,255,255,0.5)" /></>,
  phone: <><rect x="74" y="16" width="52" height="110" rx="12" fill="rgba(0,0,0,0.32)" /><rect x="82" y="30" width="36" height="22" rx="5" fill="rgba(255,255,255,0.7)" /><rect x="82" y="58" width="36" height="6" rx="3" fill="rgba(255,255,255,0.45)" /><rect x="82" y="70" width="26" height="6" rx="3" fill="rgba(255,255,255,0.45)" /><rect x="82" y="90" width="36" height="12" rx="6" fill="rgba(255,255,255,0.9)" /></>,
  chart: <><path d="M30 104L66 74l30 16 40-44 34 20" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><rect x="30" y="110" width="140" height="3" rx="1.5" fill="rgba(255,255,255,0.3)" /></>,
  doc: <><rect x="62" y="22" width="76" height="100" rx="6" fill="rgba(0,0,0,0.28)" />{[40, 54, 68, 82, 96].map((y, i) => <rect key={y} x="74" y={y} width={i === 0 ? 30 : i % 2 ? 52 : 44} height="5" rx="2.5" fill="rgba(255,255,255,0.7)" />)}</>,
  can: <><rect x="78" y="26" width="44" height="86" rx="10" fill="rgba(0,0,0,0.3)" /><rect x="78" y="52" width="44" height="30" fill="rgba(255,255,255,0.85)" /><circle cx="100" cy="67" r="8" fill="rgba(0,0,0,0.35)" /></>,
  heart: <><path d="M100 108C56 80 48 50 70 40C84 34 96 40 100 52C104 40 116 34 130 40C152 50 144 80 100 108Z" fill="rgba(255,255,255,0.88)" /><path d="M38 74h32l8-14 12 28 8-14h34" fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></>,
  coin: <><circle cx="100" cy="70" r="40" fill="rgba(255,255,255,0.85)" /><circle cx="100" cy="70" r="30" fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth="4" /><path d="M100 50v40M90 60h14a7 7 0 0 1 0 14H92a7 7 0 0 0 0 14h16" fill="none" stroke="rgba(0,0,0,0.4)" strokeWidth="4" strokeLinecap="round" /></>,
  store: <><path d="M40 56l10-24h100l10 24z" fill="rgba(255,255,255,0.85)" /><rect x="46" y="56" width="108" height="56" fill="rgba(0,0,0,0.3)" /><rect x="88" y="76" width="24" height="36" rx="3" fill="rgba(255,255,255,0.8)" /></>,
};

const C = (t, c, m, a, b, p) => ({ t, c, m, a, b, p });
const CARDS = [
  C('Mobile app', 'Apps', 'phone', '#1e3a8a', '#3b82f6', 'Build a mobile app for '),
  C('Dashboard', 'Apps', 'chart', '#134e4a', '#14b8a6', 'Build a dashboard for '),
  C('Booking app', 'Apps', 'phone', '#4c1d95', '#8b5cf6', 'Build a booking app for '),
  C('Chat app', 'Apps', 'phone', '#0c4a6e', '#38bdf8', 'Build a chat app with '),
  C('Portfolio website', 'Websites', 'site', '#12343b', '#2d6a6f', 'Build a portfolio website for '),
  C('Landing page', 'Websites', 'site', '#312e81', '#6366f1', 'Build a landing page for '),
  C('Online store', 'Websites', 'store', '#7c2d12', '#f97316', 'Build an online store selling '),
  C('Restaurant site', 'Websites', 'store', '#7f1d1d', '#ef4444', 'Build a restaurant website for '),
  C('Pitch deck', 'Slides', 'slides', '#1f2937', '#475569', 'Create a pitch deck for '),
  C('Report slides', 'Slides', 'slides', '#7c2d12', '#ea580c', 'Create slides summarising '),
  C('Lesson slides', 'Slides', 'slides', '#14532d', '#22c55e', 'Create lesson slides about '),
  C('Short film', 'Videos', 'film', '#3b2a1e', '#c2703a', 'Create a short film about a lighthouse keeper who finds a message in a bottle'),
  C('Promo ad', 'Videos', 'orb', '#0f4c81', '#2bb3c0', 'Make a 15-second promo ad for '),
  C('Explainer', 'Videos', 'bars', '#2d2a4a', '#7a6ff0', 'Make an explainer video about '),
  C('Product video', 'Videos', 'can', '#c2410c', '#f59e0b', 'Make a product video for '),
  C('Poster', 'Images', 'poster', '#831843', '#ec4899', 'Create a poster of '),
  C('Logo', 'Images', 'orb', '#064e3b', '#10b981', 'Design a logo for '),
  C('Social post', 'Images', 'poster', '#701a75', '#d946ef', 'Design an Instagram post for '),
  C('Market report', 'Research', 'doc', '#3f3f46', '#a1a1aa', 'Research and write a market report on '),
  C('Study guide', 'Research', 'doc', '#581c87', '#a855f7', 'Make a study guide for '),
  C('Fitness app', 'Health', 'heart', '#9f1239', '#fb7185', 'Build a fitness tracker app with workouts and progress charts'),
  C('Meal planner', 'Health', 'doc', '#14532d', '#4ade80', 'Make a 7-day healthy meal plan with grocery list for '),
  C('Clinic website', 'Health', 'site', '#0e7490', '#22d3ee', 'Build a website for a clinic with appointment booking for '),
  C('Wellness dashboard', 'Health', 'chart', '#831843', '#f472b6', 'Build a wellness dashboard tracking sleep, water, steps and mood'),
  C('Telehealth app', 'Health', 'phone', '#115e59', '#2dd4bf', 'Build a telehealth app where patients book video consults'),
  C('Health report', 'Health', 'doc', '#7f1d1d', '#f87171', 'Research and write a report on '),
  C('Business plan', 'Business', 'doc', '#1e293b', '#64748b', 'Write a full business plan for '),
  C('CRM dashboard', 'Business', 'chart', '#1e3a8a', '#60a5fa', 'Build a CRM dashboard for tracking leads and sales'),
  C('Invoice app', 'Business', 'phone', '#78350f', '#fbbf24', 'Build an invoice and billing app for '),
  C('Startup pitch', 'Business', 'slides', '#312e81', '#818cf8', 'Create an investor pitch deck for a startup that '),
  C('Marketing plan', 'Business', 'doc', '#9a3412', '#fb923c', 'Write a 90-day marketing plan for '),
  C('Shop dashboard', 'Business', 'store', '#134e4a', '#5eead4', 'Build a sales dashboard for a small shop'),
  C('Budget tracker', 'Wealth', 'coin', '#713f12', '#facc15', 'Build a budget and expense tracker app'),
  C('Stock dashboard', 'Wealth', 'chart', '#14532d', '#34d399', 'Build a stock portfolio dashboard with charts'),
  C('Investment report', 'Wealth', 'doc', '#064e3b', '#6ee7b7', 'Research and write an investment report on '),
  C('Savings plan', 'Wealth', 'coin', '#854d0e', '#fde047', 'Make a savings and wealth plan to reach '),
  C('Loan calculator', 'Wealth', 'phone', '#365314', '#a3e635', 'Build a loan and EMI calculator app'),
  C('Crypto tracker', 'Wealth', 'chart', '#7c2d12', '#fdba74', 'Build a live crypto price tracker'),
  C('Quiz app', 'Education', 'phone', '#4c1d95', '#c084fc', 'Build a quiz app about '),
  C('Course website', 'Education', 'site', '#1e3a8a', '#93c5fd', 'Build a course website for teaching '),
  C('Flashcards', 'Education', 'doc', '#134e4a', '#99f6e4', 'Make flashcards to learn '),
  C('Resume', 'Career', 'doc', '#1e293b', '#38bdf8', 'Write a professional resume for '),
  C('Cover letter', 'Career', 'doc', '#3f3f46', '#a1a1aa', 'Write a cover letter for a '),
  C('Developer portfolio', 'Career', 'site', '#0f172a', '#6366f1', 'Build a developer portfolio website with projects for '),
  C('Interview prep', 'Career', 'doc', '#4c1d95', '#a78bfa', 'Prepare me for a job interview as '),
  C('Job tracker', 'Career', 'chart', '#134e4a', '#2dd4bf', 'Build a job application tracker app'),
  C('LinkedIn post', 'Career', 'poster', '#0c4a6e', '#0ea5e9', 'Write a LinkedIn post about '),
  C('ML project', 'AI & Data', 'chart', '#1e1b4b', '#818cf8', 'Build a machine learning project that predicts '),
  C('Data dashboard', 'AI & Data', 'chart', '#064e3b', '#34d399', 'Build an interactive data dashboard for '),
  C('AI chatbot', 'AI & Data', 'phone', '#312e81', '#a5b4fc', 'Build an AI chatbot website for '),
  C('SQL practice', 'AI & Data', 'doc', '#7c2d12', '#fb923c', 'Create SQL practice questions with answers on '),
  C('Data analysis', 'AI & Data', 'bars', '#134e4a', '#5eead4', 'Analyse this data and show charts: '),
  C('Statistics notes', 'AI & Data', 'doc', '#3b0764', '#c084fc', 'Make simple statistics notes with examples on '),
  C('Browser game', 'Games', 'orb', '#7f1d1d', '#f87171', 'Build a simple browser game where '),
  C('Snake game', 'Games', 'orb', '#14532d', '#4ade80', 'Build a Snake game with score and levels'),
  C('Trivia game', 'Games', 'phone', '#4c1d95', '#d8b4fe', 'Build a trivia game about '),
  C('Puzzle game', 'Games', 'orb', '#1e3a8a', '#60a5fa', 'Build a sliding puzzle game'),
  C('Memory cards', 'Games', 'poster', '#831843', '#f9a8d4', 'Build a memory card matching game about '),
  C('Original song', 'Music', 'orb', '#701a75', '#e879f9', 'Write an original song about '),
  C('Playlist', 'Music', 'orb', '#0f4c81', '#38bdf8', 'Make a playlist of songs for '),
  C('Podcast script', 'Music', 'doc', '#3f3f46', '#d4d4d8', 'Write a podcast episode script about '),
  C('Voiceover', 'Music', 'orb', '#7c2d12', '#fdba74', 'Write a 30-second voiceover script for '),
  C('Trip itinerary', 'Travel', 'site', '#0c4a6e', '#38bdf8', 'Plan a 5-day trip itinerary for '),
  C('Packing list', 'Travel', 'doc', '#134e4a', '#5eead4', 'Make a packing list for a trip to '),
  C('Budget trip', 'Travel', 'coin', '#713f12', '#fcd34d', 'Plan a budget trip to '),
  C('Photo spots', 'Travel', 'poster', '#7f1d1d', '#fca5a5', 'Show the best photo spots in '),
  C('Visa guide', 'Travel', 'doc', '#1e3a8a', '#93c5fd', 'Explain the visa process for working in '),
  C('Recipe', 'Food', 'store', '#7c2d12', '#fb923c', 'Give me a recipe for '),
  C('Meal prep', 'Food', 'doc', '#14532d', '#86efac', 'Make a weekly meal prep plan for '),
  C('Menu design', 'Food', 'poster', '#831843', '#fb7185', 'Design a restaurant menu for '),
  C('Cafe website', 'Food', 'site', '#78350f', '#fbbf24', 'Build a cafe website for '),
  C('Captions', 'Social', 'poster', '#701a75', '#f0abfc', 'Write 10 Instagram captions for '),
  C('YouTube script', 'Social', 'film', '#7f1d1d', '#ef4444', 'Write a YouTube video script about '),
  C('Content calendar', 'Social', 'doc', '#1e293b', '#94a3b8', 'Make a 30-day content calendar for '),
  C('Ad copy', 'Social', 'doc', '#9a3412', '#fdba74', 'Write ad copy for '),
  C('Brand kit', 'Social', 'orb', '#064e3b', '#6ee7b7', 'Create a brand kit with name, colors and tagline for '),
  C('App UI', 'Design', 'phone', '#1e3a8a', '#818cf8', 'Design a clean app UI for '),
  C('Icon set', 'Design', 'orb', '#312e81', '#a5b4fc', 'Design a set of simple icons for '),
  C('Wallpaper', 'Design', 'poster', '#0f172a', '#38bdf8', 'Create a wallpaper of '),
  C('Business card', 'Design', 'poster', '#1f2937', '#9ca3af', 'Design a business card for '),
  C('Invitation', 'Design', 'poster', '#831843', '#f472b6', 'Design an invitation for '),
  C('Habit tracker', 'Lifestyle', 'chart', '#14532d', '#4ade80', 'Build a habit tracker app'),
  C('Workout plan', 'Lifestyle', 'heart', '#9f1239', '#fb7185', 'Make a 4-week workout plan for '),
  C('Study timetable', 'Lifestyle', 'doc', '#1e3a8a', '#93c5fd', 'Make a study timetable for '),
  C('Journal app', 'Lifestyle', 'phone', '#4c1d95', '#c4b5fd', 'Build a journal app with mood tracking'),
  C('Event plan', 'Lifestyle', 'doc', '#7c2d12', '#fdba74', 'Plan an event: '),
  C('Explain simply', 'Science', 'bars', '#134e4a', '#5eead4', 'Explain simply with examples: '),
  C('Experiments', 'Science', 'orb', '#312e81', '#818cf8', 'Give science experiment ideas about '),
  C('Paper summary', 'Science', 'doc', '#3f3f46', '#a1a1aa', 'Summarise this research paper: '),
  C('Mind map', 'Science', 'orb', '#581c87', '#d8b4fe', 'Make a mind map of '),
  C('Timeline', 'Science', 'bars', '#7c2d12', '#fb923c', 'Make a timeline of '),
  C('Fantasy landscape', 'Images', 'poster', '#0f4c81', '#7dd3fc', 'Create a fantasy landscape of '),
  C('Character art', 'Images', 'poster', '#581c87', '#c084fc', 'Create character art of '),
  C('Logo animation', 'Videos', 'orb', '#064e3b', '#34d399', 'Make a logo animation for '),
  C('Travel vlog', 'Videos', 'film', '#0c4a6e', '#7dd3fc', 'Make a short travel vlog about '),
];
const TABS = ['All', 'Apps', 'Websites', 'Slides', 'Videos', 'Images', 'Research', 'Health', 'Business', 'Wealth', 'Education', 'Career', 'AI & Data', 'Games', 'Music', 'Travel', 'Food', 'Social', 'Design', 'Lifestyle', 'Science'];
const CHIPS = [['Build a website', 'Code', 'Build a website for '], ['Create slides', 'Slides', 'Create a slide deck about '], ['Research a topic', 'Mind map', 'Research '], ['Make a video', 'Animation', 'Make a short video about '], ['Create an image', 'Design', 'Create an image of ']];
const MORE = [['Mobile app', 'Mobile app', 'Build a mobile app for '], ['Image', 'Design', 'Generate an image of '], ['Spreadsheet', 'Sheet', 'Make a spreadsheet for '], ['Visualization', 'Chart', 'Visualize this data: '], ['Document', 'Docs', 'Write a document about '], ['Presentation', 'Slides', 'Create a presentation about '], ['Automation', 'Kanban', 'Automate '], ['Animation', 'Animation', 'Create an animation of ']];
const HEIGHTS = [170, 230, 190, 260, 180, 220, 200, 250];

function fill(text) {
  const ta = document.querySelector('textarea');
  if (!ta) return;
  try {
    const set = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
    set.call(ta, text);
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    ta.focus();
    ta.setSelectionRange(text.length, text.length);
    ta.scrollIntoView({ block: 'center', behavior: 'smooth' });
  } catch (e) {}
}

const STARTERS = {
  Websites: [['Portfolio that gets replies', 'Build a portfolio website for an AI engineer with projects and contact form'], ['Cafe with menu', 'Build a cafe website with menu, photos and table booking'], ['Product launch page', 'Build a landing page for a new app with pricing and FAQ']],
  Slides: [['Investor pitch', 'Create a pitch deck for my AI startup'], ['Teach a topic', 'Create lesson slides about how neural networks learn'], ['Monthly review', 'Create slides summarising a monthly sales report']],
  Videos: [['Short story film', 'Create a short film about a market full of colourful spices'], ['Product promo', 'Make a 15-second promo ad for a smart water bottle'], ['Explain an idea', 'Make an explainer video about how GPS works']],
  Images: [['Poster', 'Create a poster of a space exploration festival'], ['Logo', 'Design a logo for a coffee brand'], ['Wallpaper', 'Create a wallpaper of a misty mountain sunrise']],
  Research: [['Market report', 'Research and write a market report on electric scooters in India'], ['Compare tools', 'Research and compare the best free AI coding tools'], ['Career path', 'Research how to become an AI engineer in Finland']],
};
const GUESS = [['Websites', /website|landing|portfolio|store|app\b/i], ['Slides', /slide|deck|presentation/i], ['Videos', /video|film|animation/i], ['Images', /image|logo|poster|wallpaper|draw/i], ['Research', /research|report|compare|study/i]];
const APPS = [['GitHub', 'github.com'], ['Notion', 'notion.so'], ['Slack', 'slack.com'], ['Gmail', 'mail.google.com'], ['Drive', 'drive.google.com'], ['Calendar', 'calendar.google.com']];
const BRIEF = [['Today\u2019s news', 'What is in the world news today?'], ['Weather', 'What is the weather today in my city?'], ['Stocks', 'What is Tesla stock price today?']];
const box = { border: '1px solid rgba(128,128,128,0.32)', background: 'transparent', color: FG, borderRadius: 14, cursor: 'pointer' };

const ICONS = { Websites: 'Code', Slides: 'Slides', Videos: 'Animation', Images: 'Design', Research: 'Mind map' };

const HUB_MAIN = [['Build a website', 'Code', '#2563eb', 'Build a website for '], ['Create slides', 'Slides', '#e5484d', 'Create slides about '], ['Research a topic', 'Mind map', '#16a34a', 'Research this topic: '], ['Make a video', 'Animation', '#d97706', 'Make a video about ']];
const HUB_MORE = [['Build a mobile app', 'Code', 'Build a mobile app for '], ['Make a game', 'Animation', 'Make a game where '], ['Generate image', 'Design', 'Generate an image of '], ['Spreadsheet', 'Slides', 'Create a spreadsheet for '], ['Visualization', 'Mind map', 'Make a chart that shows '], ['Generate audio', 'Animation', 'Write an audio script about '], ['Document', 'Slides', 'Write a document about '], ['Automation', 'Code', 'Plan an automation that ']];
const HUB_MX = `
.mx-root ~ *{display:none !important}
/* box-lock */
div:has(> .stoic-centered){overflow:hidden !important}
.stoic-centered{height:100% !important;min-height:0 !important;padding-bottom:16px !important;justify-content:flex-start !important}
.stoic-centered > div{height:100%;min-height:0;display:flex;flex-direction:column;padding-top:5vh}
.stoic-centered h1.mx-h1{flex:0 0 auto;font-family:Georgia,'Times New Roman',serif !important;font-weight:400 !important}
.stoic-centered .stoic-suggest{flex:1 1 0 !important;min-height:0 !important;height:auto !important;overflow-y:auto !important;margin-bottom:12px !important;scrollbar-width:none}
.stoic-centered .mx-composer{flex:0 0 auto;position:static !important}
.mx-composer #search-box{border:1px solid rgba(128,128,128,.35) !important;border-radius:22px !important;box-shadow:0 10px 34px rgba(0,0,0,.09) !important;min-height:112px;justify-content:space-between}
html body .mx-root .mx-grid button.mx-card{border:1px solid rgba(128,128,128,.34) !important;box-shadow:0 2px 8px rgba(0,0,0,.05) !important;transition:transform .2s ease,box-shadow .2s ease;animation:mxup .4s ease both}
html body .mx-root .mx-grid button.mx-card:hover{transform:translateY(-4px);box-shadow:0 12px 26px rgba(0,0,0,.11) !important}
.mx-grid button.mx-card:nth-child(2){animation-delay:.05s !important}
.mx-grid button.mx-card:nth-child(3){animation-delay:.1s !important}
.mx-grid button.mx-card:nth-child(4){animation-delay:.15s !important}
.mx-grid button.mx-card:nth-child(5){animation-delay:.2s !important}
.mx-panel{box-shadow:0 8px 24px rgba(0,0,0,.07);animation:mxup .25s ease both}
@keyframes mxup{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
/* box-still */
.stoic-suggest{height:340px;overflow-y:auto}
.stoic-suggest>div{margin:0 !important;height:100%;display:flex;flex-direction:column}
.stoic-suggest .mx-root:has(.mx-res,.mx-start,.mx-panel){margin-top:auto !important}
.stoic-suggest:has(.mx-banner){height:auto;overflow:visible}
body.mx-page:not(:has(.mx-banner)) h1.mx-h1{display:block;visibility:hidden}
body.mx-page h1.mx-h1{display:none}
.mx-composer{position:sticky;bottom:10px;z-index:40}
.mx-res{display:flex;flex-direction:column;gap:10px;text-align:left;padding:14px;border-radius:18px;border:1px solid rgba(128,128,128,.28);font-size:13px}
.mx-res small{opacity:.65}
.mx-rep{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
html body .mx-root .mx-rep button{display:flex;flex-direction:column;gap:8px;text-align:left;padding:12px !important;border-radius:12px !important;border:1px solid rgba(128,128,128,.25) !important;background:transparent !important;color:inherit;cursor:pointer}
.mx-bars{display:flex;flex-direction:column;gap:4px;width:100%}
.mx-bars span{height:5px;border-radius:9px;background:#3b82f6}
.mx-asks{display:flex;flex-wrap:wrap;gap:8px}
html body .mx-root .mx-asks button{padding:7px 12px !important;border-radius:999px !important;border:1px solid rgba(128,128,128,.25) !important;background:transparent !important;color:inherit;cursor:pointer}
.mx-mode{align-self:flex-start;padding:4px 12px;border-radius:999px;color:#2563eb;background:rgba(37,99,235,.12)}
@media(max-width:640px){.mx-rep{grid-template-columns:repeat(2,minmax(0,1fr))}}
h1.mx-title{font-size:0 !important;text-align:center}
h1.mx-title::before{content:"What can I do for you?";font:400 40px Georgia,'Times New Roman',serif}
html body .mx-root .mx-grid button.mx-card{border:1px solid rgba(128,128,128,.28) !important;border-radius:16px !important;box-shadow:0 1px 4px rgba(0,0,0,.06) !important}
.mx-banner{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:10px;padding:26px 28px;border-radius:18px;background:rgba(128,128,128,.09)}
.mx-banner h2{margin:0 0 10px;font:400 30px/1.2 Georgia,serif}
.mx-fan{display:flex}
.mx-fan span{position:relative;width:110px;height:130px;margin-left:-22px;border-radius:12px;overflow:hidden;box-shadow:0 8px 20px rgba(0,0,0,.18)}
.mx-fan span:nth-child(1){transform:rotate(-8deg)}
.mx-fan span:nth-child(3){transform:rotate(8deg)}
html body .mx-root button.mx-tab{border:0 !important;border-radius:8px !important;padding:6px 14px !important;background:transparent !important;color:inherit;cursor:pointer}
html body .mx-root button.mx-tab.on{background:rgba(128,128,128,.18) !important}
.mx-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 12px;padding-bottom:30px}
.mx-card2{display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:0;border:0;background:transparent;color:inherit;text-align:left;cursor:pointer;font-size:13px}
.mx-pic{position:relative;width:100%;height:135px;border-radius:12px;overflow:hidden;background:rgba(128,128,128,.15);border:1px solid rgba(128,128,128,.22)}
.mx-card2:hover .mx-img{transform:scale(1.06)}
.mx-tag{font-size:11px;opacity:.65;padding:2px 7px;border-radius:5px;background:rgba(128,128,128,.14)}
@media(max-width:640px){.mx-cards{grid-template-columns:repeat(2,minmax(0,1fr))}.mx-fan{display:none}}
dialog.mx-dlg{width:min(1180px,96vw) !important}
.mx-box{grid-template-columns:130px 1fr 310px !important}
.mx-rail{display:flex;flex-direction:column;gap:8px;height:min(600px,75vh);overflow-y:auto}
.mx-box button.mx-thumb{position:relative;flex:0 0 84px;min-width:120px;overflow:hidden;padding:0;border:2px solid transparent !important}
.mx-box button.mx-thumb.on{border-color:#3b82f6 !important}
.mx-thumb .mx-cap{font-size:11px;padding:14px 6px 4px}
.mx-stage.phone{width:280px;margin:0 auto;border-radius:30px}
dialog.mx-dlg:has(.mx-light){background:#fff !important}
.mx-box.mx-light,.mx-box.mx-light textarea{color:#111 !important}
.mx-light button:not(.mx-thumb){background:#eee !important;color:#111 !important}
.mx-light button.on:not(.mx-thumb){background:#c9c9c9 !important}
.mx-box.mx-light button.mx-go{background:#111 !important;color:#fff !important}
@media(max-width:760px){.mx-box{grid-template-columns:1fr !important}.mx-rail{flex-direction:row;height:auto;overflow-x:auto}}
.mx-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.mx-grid button.mx-card{display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;height:114px;padding:16px !important;border:1px solid rgba(128,128,128,.3) !important;border-radius:14px !important;background:transparent !important;color:inherit;font-size:13.5px;text-align:left;cursor:pointer}
.mx-grid button.mx-card:hover,.mx-item:hover{background:rgba(128,128,128,.1) !important}
.mx-panel{border:1px solid rgba(128,128,128,.3);border-radius:16px;padding:12px}
.mx-four{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
button.mx-item{display:flex;flex-direction:column;gap:10px;align-items:flex-start;padding:12px !important;border:0 !important;border-radius:10px !important;background:transparent !important;color:inherit;font-size:13px;text-align:left;cursor:pointer}
@media(max-width:640px){.mx-grid,.mx-four{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;

const HUB_IDEAS = {
  'Build a website': 'Cafe|coffee shop interior;Portfolio|laptop desk workspace;Clothing store|clothing boutique;College event|concert crowd lights;Travel agency|tropical beach;Gym|fitness gym;Restaurant|restaurant food plate;Real estate|modern house architecture',
  'Create slides': 'Startup pitch|business meeting;Business review|office skyscraper;Neural networks|circuit board;Product study|supermarket shelves;Climate report|glacier;Space mission|rocket launch;History lesson|ancient temple;Health talk|fresh vegetables',
  'Research a topic': 'Electric scooters|electric scooter;Coding tools|programming code screen;Jobs in Finland|Helsinki city;Solar power|solar panels;Ocean life|coral reef;Mars|Mars planet surface;Farming|rice field;Robotics|humanoid robot',
  'Make a video': 'Water bottle ad|water splash;Spice market|spice market;How GPS works|satellite orbit;Festival sale|fireworks;Short film|city street night;Travel reel|mountain lake;Food promo|pizza;Car advert|sports car',
  'Build a mobile app': 'Habit tracker|running athlete;Food ordering|burger;Student timetable|library books;Expense splitting|friends dinner',
  'Make a game': 'Car racing|race car;Snake game|green snake;Card matching|playing cards;Brick breaker|colorful bricks',
  'Generate image': 'Mountain sunrise|mountain sunrise;Space poster|nebula;Coffee logo|coffee beans;Future city|city skyline night',
  'Spreadsheet': 'Monthly budget|coins money;Study plan|notebook pen;Shop inventory|warehouse;Job applications|office desk',
  'Visualization': 'Monthly sales|shopping mall;Study hours|students classroom;Rainfall|rain drops;Website visitors|server room',
  'Generate audio': 'Podcast intro|studio microphone;Bedtime story|night sky stars;Product advert|headphones;News brief|newspaper',
  'Document': 'Project proposal|blueprint;Leave request|fountain pen;User guide|open book;Business plan|chess board',
  'Automation': 'Daily news email|newspaper stand;Invoice saver|paper documents;Deadline reminder|alarm clock;Blog poster|typewriter',
};
const HUB_STYLES = ['Auto', 'Cinematic', 'Minimal', '3D animation'];
const HUB_CACHE = {};

function HubPhoto({ q, onLoad }) {
  const [pic, setPic] = useState(HUB_CACHE[q] || null);
  useEffect(() => {
    let on = true;
    if (HUB_CACHE[q]) { setPic(HUB_CACHE[q]); if (onLoad) onLoad(HUB_CACHE[q]); return undefined; }
    fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=1&prop=imageinfo&iiprop=url&iiurlwidth=1000&gsrsearch=' + encodeURIComponent(q + ' filetype:bitmap'))
      .then((r) => r.json())
      .then((d) => {
        const info = Object.values(d.query.pages)[0].imageinfo[0];
        HUB_CACHE[q] = info;
        if (on) { setPic(info); if (onLoad) onLoad(info); }
      })
      .catch(() => {});
    return () => { on = false; };
  }, [q]);
  return pic ? <img className="keep-color mx-img" src={pic.thumburl} alt="" /> : null;
}

const HUB_REPORTS = [['Memory', 'Does creatine improve memory or thinking?'], ['Markets', 'How do covered-call ETFs work?'], ['Money', 'How do stablecoins keep their value?'], ['Tools', 'Compare speech to text APIs for Indian languages']];
const HUB_ASKS = ['Build a competitor analysis', 'Trace the source of a quote', 'Find legally reusable images', 'Find suppliers for my specs', 'Find flights and travel options', 'Vet vendors before hiring'];
function HubResearch({ onClose }) {
  return (
    <div className="mx-res">
      <div style={{ display: 'flex', justifyContent: 'space-between' }}><b>Get started with Research</b><button type="button" className="mx-tab" onClick={onClose}>{'\u00D7'}</button></div>
      <small>Sample reports</small>
      <div className="mx-rep">
        {HUB_REPORTS.map(([k, q], n) => (
          <button key={k} type="button" onClick={() => fill(q + ' Research this and cite your sources.')}>
            <i>{k}</i>
            <span className="mx-bars">{[90, 66, 42].map((w) => <span key={w} style={{ width: (w - n * 7) + '%' }} />)}</span>
            {q}
          </button>
        ))}
      </div>
      <small>Research any topic</small>
      <div className="mx-asks">{HUB_ASKS.map((q) => <button key={q} type="button" onClick={() => fill(q + ': ')}>{q}</button>)}</div>
      <span className="mx-mode">Research</span>
    </div>
  );
}
const HUB_START = {
  'Build a mobile app': ['Create a mobile app', 'mobile app', 'Code', ['Habit tracker with streaks', 'Food ordering app for a canteen', 'Student timetable with reminders', 'Expense splitter for friends', 'Gym workout log', 'Local bus timing finder']],
  'Make a game': ['Create a game', 'game', 'Animation', ['Car dodging traffic game', 'Snake that collects stars', 'Memory card matching game', 'Brick breaker with levels', 'Quiz game about India', 'Typing speed race']],
  'Generate image': ['Generate an image', 'image', 'Design', ['Misty mountain sunrise wallpaper', 'Poster for a space festival', 'Minimal coffee brand logo', 'Futuristic Chennai skyline', 'Profile avatar in cartoon style', 'Product photo of a water bottle']],
  'Spreadsheet': ['Create a spreadsheet', 'spreadsheet', 'Slides', ['Compile a calendar of AI conferences', 'Compare top vision language models', 'Build a 10 year EV revenue table', 'Track personal spending with daily logs', 'Create a job application tracker', 'Calculate return on an investment']],
  'Visualization': ['Create a visualization', 'chart', 'Mind map', ['Chart monthly sales', 'Show study hours by subject', 'Map rainfall by month', 'Compare phone prices', 'Plot website visitors', 'Draw a budget breakdown']],
  'Generate audio': ['Generate audio', 'audio script', 'Animation', ['Podcast intro about AI', 'Bedtime story for children', 'Advert for a new app', 'Morning news brief', 'Guided study focus talk', 'Welcome message for a shop']],
  'Document': ['Create a document', 'document', 'Slides', ['Project proposal for an AI tool', 'Leave request letter', 'User guide for a web app', 'One page business plan', 'Cover letter for an AI role', 'Meeting notes template']],
  'Automation': ['Create an automation', 'automation', 'Code', ['Email me the daily news', 'Save invoices into one folder', 'Remind me before deadlines', 'Post new blog links', 'Back up files every week', 'Alert me when a price drops']],
};

function HubStarter({ name, onClose }) {
  const [title, word, icon, tasks] = HUB_START[name];
  useEffect(() => {
    const host = document.getElementById('search-box');
    if (!host) return undefined;
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.textContent = '\u00D7 ' + name;
    chip.style.cssText = 'position:absolute;left:60px;bottom:14px;z-index:5;padding:4px 12px;border-radius:999px;border:1px solid rgba(37,99,235,.35);background:rgba(37,99,235,.1);color:#2563eb;font-size:12.5px;cursor:pointer';
    chip.onclick = onClose;
    host.style.position = 'relative';
    host.appendChild(chip);
    const input = host.querySelector('[data-rich-input]');
    if (input) input.focus();
    return () => chip.remove();
  }, [name]);
  return (
    <div className="mx-start">
      <style>{`.mx-start{text-align:left;padding:12px;border-radius:18px;border:1px solid rgba(128,128,128,.28);font-size:13px}
.mx-start-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
html body .mx-root .mx-start button{border:0 !important;background:transparent !important;color:inherit;border-radius:10px !important;cursor:pointer;text-align:left}
html body .mx-root .mx-start .mx-start-grid button{display:flex;flex-direction:column;gap:12px;padding:12px !important}
html body .mx-root .mx-start button:hover{background:rgba(128,128,128,.1) !important}
@media(max-width:640px){.mx-start-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}`}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 6px 8px' }}>
        <b style={{ marginRight: 'auto' }}>{title}</b>
        <button type="button" onClick={() => fill('Start a new blank ' + word + ': ')}>{'+ New blank ' + word}</button>
        <button type="button" onClick={onClose}>{'\u00D7'}</button>
      </div>
      <div className="mx-start-grid">
        {tasks.map((t) => (
          <button key={t} type="button" onClick={() => fill(title + ': ' + t)}>
            <KindIcon kind={icon} size={16} />{t}
          </button>
        ))}
      </div>
    </div>
  );
}
function HubBar({ onConnect, onSlash }) {
  useEffect(() => {
    const wrap = document.querySelector('.mx-composer');
    const box = document.getElementById('search-box');
    if (!wrap || !box) return undefined;
    const make = (text, css, run) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.style.cssText = css + ';cursor:pointer;color:inherit;font-size:13px';
      b.onclick = run;
      return b;
    };
    const link = 'border:0;background:transparent;padding:4px 8px';
    const strip = document.createElement('div');
    strip.style.cssText = 'display:flex;gap:10px;padding:8px 12px 30px;margin-bottom:-22px;border-radius:22px 22px 0 0;border:1px solid rgba(128,128,128,.2);background:rgba(128,128,128,.07)';
    strip.appendChild(make('\uD83D\uDCC1 Choose project', link, () => {
      const nav = [...document.querySelectorAll('a,button')].find((n) => n.textContent.trim() === 'Projects');
      if (nav) nav.click();
    }));
    strip.appendChild(make('\uD83D\uDD0C Connect apps', link, () => onConnect && onConnect()));
    const plug = make('\uD83D\uDD0C', 'position:absolute;left:58px;bottom:12px;z-index:5;width:36px;height:36px;border-radius:50%;border:1px solid rgba(128,128,128,.3);background:transparent', () => onConnect && onConnect());
    plug.title = 'Connectors';
    box.style.position = 'relative';
    box.appendChild(plug);
    wrap.prepend(strip);
    const slash = (e) => {
      if (box.contains(e.target) && e.target.textContent === '/') { fill(''); onSlash(); }
    };
    document.addEventListener('input', slash);
    return () => { strip.remove(); plug.remove(); document.removeEventListener('input', slash); };
  }, []);
  return <style>{'.mx-composer #search-box{position:relative;z-index:1}.mx-composer .stoic-rich[data-empty]::before{content:"Assign a task or type / for more" !important}'}</style>;
}
function Hub({ onConnect }) {
  const [more, setMore] = useState(false);
  const [view, setView] = useState(null);
  const [item, setItem] = useState(null);
  const [story, setStory] = useState('');
  const [style, setStyle] = useState('Auto');
  const [credit, setCredit] = useState('');
  const [tab, setTab] = useState('All');
  useEffect(() => {
    setTab('All');
    document.body.classList.toggle('mx-page', !!view);
    return () => document.body.classList.remove('mx-page');
  }, [view]);
  const [phone, setPhone] = useState(false);
  const dlg = useRef(null);
  useEffect(() => { if (item && dlg.current && !dlg.current.open) dlg.current.showModal(); }, [item]);
  const close = () => { if (dlg.current) dlg.current.close(); setItem(null); };
  const pick = (t, q) => { setStory(''); setStyle('Auto'); setCredit(''); setItem({ t, q }); };
  const use = () => {
    const p = view.p + item.t.toLowerCase() + (story ? '. ' + story : '') + (style === 'Auto' ? '' : '. Style: ' + style);
    close();
    setTimeout(() => fill(p), 0);
  };
  const ideas = view ? HUB_IDEAS[view.name].split(';').map((s) => s.split('|')) : [];
  const tile = ([t, q], tall) => (
    <button key={t} type="button" className="mx-tile" style={{ height: tall }} onClick={() => pick(t, q)}>
      <HubPhoto q={q} />
      <span className="mx-cap">{t}</span>
    </button>
  );
  const css = HUB_MX + `
.mx-root ~ *{display:none !important}
/* box-lock */
div:has(> .stoic-centered){overflow:hidden !important}
.stoic-centered{height:100% !important;min-height:0 !important;padding-bottom:16px !important;justify-content:flex-start !important}
.stoic-centered > div{height:100%;min-height:0;display:flex;flex-direction:column;padding-top:5vh}
.stoic-centered h1.mx-h1{flex:0 0 auto;font-family:Georgia,'Times New Roman',serif !important;font-weight:400 !important}
.stoic-centered .stoic-suggest{flex:1 1 0 !important;min-height:0 !important;height:auto !important;overflow-y:auto !important;margin-bottom:12px !important;scrollbar-width:none}
.stoic-centered .mx-composer{flex:0 0 auto;position:static !important}
.mx-composer #search-box{border:1px solid rgba(128,128,128,.35) !important;border-radius:22px !important;box-shadow:0 10px 34px rgba(0,0,0,.09) !important;min-height:112px;justify-content:space-between}
html body .mx-root .mx-grid button.mx-card{border:1px solid rgba(128,128,128,.34) !important;box-shadow:0 2px 8px rgba(0,0,0,.05) !important;transition:transform .2s ease,box-shadow .2s ease;animation:mxup .4s ease both}
html body .mx-root .mx-grid button.mx-card:hover{transform:translateY(-4px);box-shadow:0 12px 26px rgba(0,0,0,.11) !important}
.mx-grid button.mx-card:nth-child(2){animation-delay:.05s !important}
.mx-grid button.mx-card:nth-child(3){animation-delay:.1s !important}
.mx-grid button.mx-card:nth-child(4){animation-delay:.15s !important}
.mx-grid button.mx-card:nth-child(5){animation-delay:.2s !important}
.mx-panel{box-shadow:0 8px 24px rgba(0,0,0,.07);animation:mxup .25s ease both}
@keyframes mxup{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
/* box-still */
.stoic-suggest{height:340px;overflow-y:auto}
.stoic-suggest>div{margin:0 !important;height:100%;display:flex;flex-direction:column}
.stoic-suggest .mx-root:has(.mx-res,.mx-start,.mx-panel){margin-top:auto !important}
.stoic-suggest:has(.mx-banner){height:auto;overflow:visible}
body.mx-page:not(:has(.mx-banner)) h1.mx-h1{display:block;visibility:hidden}
body.mx-page h1.mx-h1{display:none}
.mx-composer{position:sticky;bottom:10px;z-index:40}
.mx-res{display:flex;flex-direction:column;gap:10px;text-align:left;padding:14px;border-radius:18px;border:1px solid rgba(128,128,128,.28);font-size:13px}
.mx-res small{opacity:.65}
.mx-rep{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
html body .mx-root .mx-rep button{display:flex;flex-direction:column;gap:8px;text-align:left;padding:12px !important;border-radius:12px !important;border:1px solid rgba(128,128,128,.25) !important;background:transparent !important;color:inherit;cursor:pointer}
.mx-bars{display:flex;flex-direction:column;gap:4px;width:100%}
.mx-bars span{height:5px;border-radius:9px;background:#3b82f6}
.mx-asks{display:flex;flex-wrap:wrap;gap:8px}
html body .mx-root .mx-asks button{padding:7px 12px !important;border-radius:999px !important;border:1px solid rgba(128,128,128,.25) !important;background:transparent !important;color:inherit;cursor:pointer}
.mx-mode{align-self:flex-start;padding:4px 12px;border-radius:999px;color:#2563eb;background:rgba(37,99,235,.12)}
@media(max-width:640px){.mx-rep{grid-template-columns:repeat(2,minmax(0,1fr))}}
h1.mx-title{font-size:0 !important;text-align:center}
h1.mx-title::before{content:"What can I do for you?";font:400 40px Georgia,'Times New Roman',serif}
html body .mx-root .mx-grid button.mx-card{border:1px solid rgba(128,128,128,.28) !important;border-radius:16px !important;box-shadow:0 1px 4px rgba(0,0,0,.06) !important}
.mx-banner{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:10px;padding:26px 28px;border-radius:18px;background:rgba(128,128,128,.09)}
.mx-banner h2{margin:0 0 10px;font:400 30px/1.2 Georgia,serif}
.mx-fan{display:flex}
.mx-fan span{position:relative;width:110px;height:130px;margin-left:-22px;border-radius:12px;overflow:hidden;box-shadow:0 8px 20px rgba(0,0,0,.18)}
.mx-fan span:nth-child(1){transform:rotate(-8deg)}
.mx-fan span:nth-child(3){transform:rotate(8deg)}
html body .mx-root button.mx-tab{border:0 !important;border-radius:8px !important;padding:6px 14px !important;background:transparent !important;color:inherit;cursor:pointer}
html body .mx-root button.mx-tab.on{background:rgba(128,128,128,.18) !important}
.mx-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 12px;padding-bottom:30px}
.mx-card2{display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:0;border:0;background:transparent;color:inherit;text-align:left;cursor:pointer;font-size:13px}
.mx-pic{position:relative;width:100%;height:135px;border-radius:12px;overflow:hidden;background:rgba(128,128,128,.15);border:1px solid rgba(128,128,128,.22)}
.mx-card2:hover .mx-img{transform:scale(1.06)}
.mx-tag{font-size:11px;opacity:.65;padding:2px 7px;border-radius:5px;background:rgba(128,128,128,.14)}
@media(max-width:640px){.mx-cards{grid-template-columns:repeat(2,minmax(0,1fr))}.mx-fan{display:none}}
dialog.mx-dlg{width:min(1180px,96vw) !important}
.mx-box{grid-template-columns:130px 1fr 310px !important}
.mx-rail{display:flex;flex-direction:column;gap:8px;height:min(600px,75vh);overflow-y:auto}
.mx-box button.mx-thumb{position:relative;flex:0 0 84px;min-width:120px;overflow:hidden;padding:0;border:2px solid transparent !important}
.mx-box button.mx-thumb.on{border-color:#3b82f6 !important}
.mx-thumb .mx-cap{font-size:11px;padding:14px 6px 4px}
.mx-stage.phone{width:280px;margin:0 auto;border-radius:30px}
dialog.mx-dlg:has(.mx-light){background:#fff !important}
.mx-box.mx-light,.mx-box.mx-light textarea{color:#111 !important}
.mx-light button:not(.mx-thumb){background:#eee !important;color:#111 !important}
.mx-light button.on:not(.mx-thumb){background:#c9c9c9 !important}
.mx-box.mx-light button.mx-go{background:#111 !important;color:#fff !important}
@media(max-width:760px){.mx-box{grid-template-columns:1fr !important}.mx-rail{flex-direction:row;height:auto;overflow-x:auto}}
.mx-wall{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
button.mx-tile{position:relative;overflow:hidden;padding:0 !important;border:0 !important;border-radius:10px !important;background:linear-gradient(135deg,#334155,#0f172a) !important;cursor:pointer}
.mx-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .5s ease}
.mx-tile:hover .mx-img{transform:scale(1.08)}
.mx-cap{position:absolute;left:0;right:0;bottom:0;padding:26px 10px 8px;text-align:left;font-size:13px;font-weight:600;color:#fff !important;background:linear-gradient(transparent,rgba(0,0,0,.75))}
dialog.mx-dlg{border:0;padding:0;border-radius:22px;width:min(1100px,94vw);background:#1c1c1a !important}
dialog.mx-dlg::backdrop{background:rgba(0,0,0,.6);backdrop-filter:blur(6px)}
.mx-box{display:grid;grid-template-columns:1fr 330px;gap:18px;padding:18px;color:#f2f2ee !important}
.mx-stage{position:relative;height:min(560px,70vh);border-radius:14px;overflow:hidden;background:#000}
.mx-stage .mx-img{animation:mxmove 14s ease-in-out infinite alternate}
@keyframes mxmove{from{transform:scale(1)}to{transform:scale(1.18) translate(-3%,-2%)}}
.mx-box textarea{width:100%;height:90px;box-sizing:border-box;padding:10px;border-radius:12px;border:1px solid #555;background:transparent !important;color:#f2f2ee !important;resize:none}
.mx-box button{cursor:pointer;border:0;border-radius:10px;padding:8px 12px;background:#2c2c29 !important;color:#f2f2ee !important}
.mx-box button.on{background:#55554f !important}
.mx-box button.mx-go{width:100%;padding:12px;font-weight:600;background:#e8e8e4 !important;color:#111 !important}
@media(max-width:760px){.mx-wall{grid-template-columns:repeat(2,minmax(0,1fr))}.mx-box{grid-template-columns:1fr}.mx-stage{height:240px}}
`;
  return (
    <div className="mx-root" style={{ marginTop: 22, color: FG }}>
      <style>{css}</style>
      {view && HUB_START[view.name] ? (<HubStarter key={view.name} name={view.name} onClose={() => setView(null)} />) : view && view.name === 'Research a topic' ? (<HubResearch onClose={() => setView(null)} />) : view ? (
        <div>
          <button type="button" className="mx-item" onClick={() => setView(null)}>{'\u2190 Back'}</button>
          <div className="mx-banner">
            <div>
              <h2>Find a starting point,<br />pick one, and remix</h2>
              <span>{view.name}: choose an idea, then make it yours.</span>
            </div>
            <div className="mx-fan">{ideas.slice(0, 3).map(([t, q]) => <span key={t}><HubPhoto q={q} /></span>)}</div>
          </div>
          <div style={{ display: 'flex', gap: 6, margin: '18px 0 12px' }}>
            {['All', 'Popular', 'More'].map((n) => <button key={n} type="button" className={'mx-tab' + (tab === n ? ' on' : '')} onClick={() => setTab(n)}>{n}</button>)}
          </div>
          <div className="mx-cards">
            {(tab === 'Popular' ? ideas.slice(0, 4) : tab === 'More' ? ideas.slice(4) : ideas).map(([t, q]) => (
              <button key={t} type="button" className="mx-card2" onClick={() => pick(t, q)}>
                <span className="mx-pic"><HubPhoto q={q} /></span>
                <b>{t}</b>
                <span className="mx-tag">{view.name}</span>
              </button>
            ))}
          </div>
        </div>
      ) : more ? (
        <div className="mx-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 4px 8px' }}>
            <span style={{ marginRight: 'auto', fontSize: 13 }}>Explore more</span>
            <button type="button" className="mx-item" onClick={() => onConnect && onConnect()}>Connect apps</button>
            <button type="button" className="mx-item" onClick={() => setMore(false)}>{'\u00D7'}</button>
          </div>
          <div className="mx-four">
            {HUB_MORE.map(([name, icon, p]) => (
              <button key={name} type="button" className="mx-item" onClick={() => { setMore(false); setView({ name, p }); }}>
                <KindIcon kind={icon} size={18} />{name}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mx-grid">
          {HUB_MAIN.filter(([n]) => !/*HUB_HIDE*/['Create slides', 'Make a video'].includes(n)).map(([name, icon, color, p]) => (
            <button key={name} type="button" className="mx-card" onClick={() => setView({ name, p })}>
              <span style={{ color }}><KindIcon kind={icon} size={22} /></span>{name}
            </button>
          ))}
          <button type="button" className="mx-card" onClick={() => setMore(true)}>
            <span style={{ fontSize: 22, lineHeight: 1 }}>{'\u2026'}</span>Explore more
          </button>
        </div>
      )}
      <dialog ref={dlg} className="mx-dlg" onClose={() => setItem(null)} onClick={(e) => { if (e.target === dlg.current) close(); }}>
        {item && view ? (
          <div className={'mx-box' + (view.name === 'Make a video' ? '' : ' mx-light')}>
            <div className="mx-rail">
              {ideas.map(([t, q]) => (
                <button key={t} type="button" className={'mx-thumb' + (t === item.t ? ' on' : '')} onClick={() => pick(t, q)}>
                  <HubPhoto q={q} /><span className="mx-cap">{t}</span>
                </button>
              ))}
            </div>
            <div style={{ minWidth: 0 }}>
              <div className={'mx-stage' + (phone ? ' phone' : '')}><HubPhoto key={item.q} q={item.q} onLoad={(info) => setCredit(info.descriptionurl)} /></div>
              <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className={phone ? '' : 'on'} onClick={() => setPhone(false)}>Desktop</button>
                <button type="button" className={phone ? 'on' : ''} onClick={() => setPhone(true)}>Mobile</button>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <b style={{ fontSize: 18 }}>{item.t}</b>
                <button type="button" onClick={close}>{'\u00D7'}</button>
              </div>
              <span style={{ fontSize: 13, lineHeight: 1.6 }}>{view.p + item.t.toLowerCase()}. Add your own details below.</span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {[view.name, item.t, 'Free'].map((g) => <span key={g} style={{ fontSize: 11, padding: '3px 8px', borderRadius: 6, border: '1px solid rgba(128,128,128,0.4)' }}>{g}</span>)}
              </div>
              <b style={{ fontSize: 13 }}>Story</b>
              <textarea value={story} onChange={(e) => setStory(e.target.value)} placeholder="Describe what you want in one or two lines" />
              <b style={{ fontSize: 13 }}>Style</b>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {HUB_STYLES.map((s) => <button key={s} type="button" className={style === s ? 'on' : ''} onClick={() => setStyle(s)}>{s}</button>)}
              </div>
              <div style={{ marginTop: 'auto' }}>
                {credit ? <a href={credit} target="_blank" rel="noreferrer" style={{ display: 'block', marginBottom: 8, fontSize: 11, color: '#aaa' }}>Photo: Wikimedia Commons</a> : null}
                <button type="button" className="mx-go" onClick={use}>Use template</button>
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
function Card({ it, h }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={() => window.dispatchEvent(new CustomEvent('stoic-preview', { detail: it }))} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} style={{ position: 'relative', display: 'block', width: '100%', height: h, border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, overflow: 'hidden', cursor: 'pointer', padding: 0, background: 'linear-gradient(135deg,' + it.a + ',' + it.b + ')', transform: hov ? 'translateY(-3px)' : 'none', boxShadow: hov ? '0 14px 30px rgba(0,0,0,0.45)' : 'none', transition: 'transform .2s ease, box-shadow .2s ease' }}>
      <svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', transform: hov ? 'scale(1.07)' : 'scale(1)', transition: 'transform .35s ease' }}>{MOTIF[it.m]}</svg>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '24px 12px 10px', textAlign: 'left', color: '#fff', fontSize: 14, fontWeight: 600, background: 'linear-gradient(to top, rgba(0,0,0,0.62), transparent)' }}>{it.t}</div>
      {hov ? <div style={{ position: 'absolute', top: 10, right: 10, padding: '4px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.92)', color: '#111', fontSize: 12, fontWeight: 600 }}>Use</div> : null}
    </button>
  );
}

export default function ManusHome({ onConnect }) {
  const [tab, setTab] = useState('All');
  const [more, setMore] = useState(false);
  const wrap = useRef(null);
  useEffect(() => {
    const h = (e) => { if (wrap.current && !wrap.current.contains(e.target)) setMore(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  const cards = tab === 'All' ? CARDS : CARDS.filter((c) => c.c === tab);
  const gal = cards.length < 8 ? cards.concat(cards.map((c) => ({ ...c, a: c.b, b: c.a }))) : cards;
  const chip = { display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 14px 8px 8px', borderRadius: 16, border: '1px solid ' + LINE, background: 'rgba(255,255,255,0.05)', color: FG, fontSize: 14, cursor: 'pointer', transition: 'background .15s ease, transform .15s ease' };
  const over = (e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.10)'; e.currentTarget.style.transform = 'translateY(-1px)'; };
  const out = (e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.transform = 'none'; };
  return (
    <div style={{ width: '100%', maxWidth: 1100, margin: '4px auto 70px', padding: 0, boxSizing: 'border-box' }}>
      <div ref={wrap} style={{ position: 'relative', display: 'none', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        {CHIPS.map(([n, k, p]) => (
          <button key={n} onClick={() => fill(p)} onMouseEnter={over} onMouseLeave={out} style={chip}><KindIcon kind={k} size={16} />{n}</button>
        ))}
        <button onClick={() => setMore((m) => !m)} onMouseEnter={over} onMouseLeave={out} style={{ ...chip, padding: '8px 16px' }}>Explore more</button>
        {more ? (
          <div style={{ position: 'absolute', top: '100%', marginTop: 10, left: '50%', transform: 'translateX(-50%)', zIndex: 50, width: 'min(560px, 94vw)', background: '#1c1c1a', border: '1px solid ' + LINE, borderRadius: 18, padding: 12, boxShadow: '0 18px 48px rgba(0,0,0,0.55)', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            {MORE.map(([n, k, p]) => (
              <button key={n} onClick={() => { setMore(false); fill(p); }} onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }} onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }} style={{ border: 'none', background: 'transparent', color: FG, cursor: 'pointer', borderRadius: 12, padding: '12px 6px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, fontSize: 12.5 }}><KindIcon kind={k} size={18} />{n}</button>
            ))}
          </div>
        ) : null}
      </div>

      <Hub onConnect={onConnect} />

      <div style={{ display: 'flex', gap: 8, margin: '34px 0 14px', overflowX: 'auto' }}>
        {TABS.map((n) => (
          <button key={n} onClick={() => setTab(n)} style={{ border: 'none', cursor: 'pointer', padding: '7px 16px', borderRadius: 999, fontSize: 13.5, whiteSpace: 'nowrap', color: tab === n ? '#0d0d0c' : MUTED, background: tab === n ? '#e8e8e4' : 'rgba(255,255,255,0.06)', transition: 'all .15s ease' }}>{n === 'All' ? 'All templates' : n}</button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 6 }}>
        {cards.map((c, i) => <div key={c.t + i} style={{ flex: '0 0 200px' }}><Card it={c} h={112} /></div>)}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '30px 0 14px' }}>
        <span style={{ color: FG, fontSize: 15, fontWeight: 600 }}>Made with Stoic</span>
        <span style={{ fontSize: 12, color: 'rgba(128,128,128,0.95)' }}>Powered by <b>Awry</b></span>
      </div>
      <div style={{ columnWidth: 210, columnGap: 14 }}>
        {gal.map((c, i) => <div key={c.t + '-g' + i} style={{ breakInside: 'avoid', marginBottom: 14 }}><Card it={c} h={HEIGHTS[i % HEIGHTS.length]} /></div>)}
      </div>
    </div>
  );
}