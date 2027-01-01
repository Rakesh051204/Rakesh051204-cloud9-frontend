import { useState, useEffect, useRef } from 'react';
import { connectorsApi } from '../api/connectors';
import { Settings, Globe, HelpCircle, Info, X, ChevronRight, ChevronDown, Check, Download, Trash2, User, Palette, Shield, Search, Bell, CreditCard, Wrench, Brain, Clock, Plug, Puzzle, Sparkles, Key, Zap, LogIn, LogOut, Monitor, Sun, Moon, ArrowUpRight } from 'lucide-react';

const LS = { prefs: 'stoic_prefs', profile: 'stoic_profile', lang: 'stoic_language' };
const CKP = 'stp_';
const ckGet = (k) => { try { const m = document.cookie.split('; ').find((x) => x.indexOf(CKP + k + '=') === 0); return m ? decodeURIComponent(m.slice(CKP.length + k.length + 1)) : null; } catch (e) { return null; } };
const ckSet = (k, s) => { try { const enc = encodeURIComponent(s); if (enc.length < 3800) document.cookie = CKP + k + '=' + enc + ';path=/;max-age=31536000;SameSite=Lax'; } catch (e) { /* ignore */ } };
const ckDel = (k) => { try { document.cookie = CKP + k + '=;path=/;max-age=0'; } catch (e) { /* ignore */ } };
const read = (k, d) => { try { const raw = ckGet(k) || localStorage.getItem(k) || '{}'; return { ...d, ...JSON.parse(raw) }; } catch (e) { return d; } };
const write = (k, v) => { const s = JSON.stringify(v); try { localStorage.setItem(k, s); } catch (e) { /* ignore */ } let ok = false; try { ok = localStorage.getItem(k) === s; } catch (e) { ok = false; } if (ok) ckDel(k); else ckSet(k, s); };


const MONO = 'ui-monospace, "Cascadia Code", Consolas, monospace';
const SERIF = 'Georgia, "Times New Roman", serif';
const FONTS = { Default: '', System: 'system-ui, "Segoe UI", Roboto, sans-serif', Serif: SERIF, Mono: MONO, 'Easy read': 'Verdana, Tahoma, sans-serif' };
const RFONTS = { 'Match interface': '', Serif: SERIF, Sans: 'system-ui, "Segoe UI", Roboto, sans-serif', Mono: MONO };
const WIDTHS = { Narrow: '680px', Medium: '', Wide: '980px' };
const ACCENTS = { Periwinkle: '', Clay: '#CC785C', Orange: '#F55036', Teal: '#4FD1C5', Green: '#5FBB7A' };
const LANGS = [['English', 'English'], ['தமிழ்', 'Tamil'], ['हिन्दी', 'Hindi'], ['Suomi', 'Finnish'], ['Español', 'Spanish'], ['Français', 'French'], ['Deutsch', 'German'], ['Português', 'Portuguese'], ['Italiano', 'Italian'], ['Svenska', 'Swedish'], ['日本語', 'Japanese'], ['한국어', 'Korean'], ['中文', 'Chinese'], ['العربية', 'Arabic'], ['Русский', 'Russian'], ['Türkçe', 'Turkish'], ['Nederlands', 'Dutch'], ['Polski', 'Polish'], ['Українська', 'Ukrainian'], ['Tiếng Việt', 'Vietnamese'], ['ไทย', 'Thai'], ['Bahasa Indonesia', 'Indonesian'], ['Bahasa Melayu', 'Malay'], ['Ελληνικά', 'Greek'], ['עברית', 'Hebrew'], ['Norsk bokmål', 'Norwegian'], ['Dansk', 'Danish'], ['Čeština', 'Czech'], ['Română', 'Romanian'], ['Magyar', 'Hungarian'], ['বাংলা', 'Bengali'], ['తెలుగు', 'Telugu'], ['ಕನ್ನಡ', 'Kannada'], ['മലയാളം', 'Malayalam'], ['मराठी', 'Marathi'], ['ગુજરાતી', 'Gujarati'], ['اردو', 'Urdu'], ['Kiswahili', 'Swahili']];

// [key, title, hint, type, default, options, group heading]
const DEFS = {
  notifications: { title: 'Notifications', rows: [
    ['nResp', 'Response completions', 'Get notified when Stoic has finished a response. Useful for long-running tasks.', 'toggle', true],
    ['nAgent', 'Agent and build jobs', 'Get notified when an ad, game or app has finished building.', 'toggle', true],
    ['nTips', 'Product updates', 'Occasional news about new Stoic features.', 'toggle', false],
  ] },
  privacy: { title: 'Privacy', rows: [
    ['pHistory', 'Save chat history', 'Keep your conversations in the sidebar.', 'toggle', true],
  ] },
  capabilities: { title: 'Capabilities', rows: [
    ['cTool', 'Tool access mode', 'Controls how connector tools are loaded in new conversations.', 'sel', 'When needed', ['When needed', 'Always']],
    ['cSearch', 'Web search', 'Let Stoic search the web and show sources for factual questions.', 'toggle', true],
    ['cSwitch', 'Switch models automatically', 'Move to a different model when a request needs one.', 'toggle', true],
    ['cArt', 'Artifacts', 'Generate documents, apps and designs in a panel next to the chat.', 'toggle', true],
    ['cAI', 'AI-powered artifacts', 'Let built apps and games use Stoic inside them.', 'toggle', false],
  ] },
  appearance: { title: '', rows: [
    ['theme', 'Theme', '', 'theme', 'Light', ['System', 'Light', 'Dark'], 'General'],
    ['font', 'Interface font', '', 'sel', 'Default', ['Default', 'System', 'Serif', 'Mono', 'Easy read']],
    ['rfont', 'Response font', '', 'sel', 'Match interface', ['Match interface', 'Serif', 'Sans', 'Mono']],
    ['width', 'Transcript width', '', 'sel', 'Medium', ['Narrow', 'Medium', 'Wide']],
    ['accent', 'Accent color', 'Used for buttons and highlights in Settings.', 'sel', 'Periwinkle', ['Periwinkle', 'Clay', 'Orange', 'Teal', 'Green']],
    ['motion', 'Motion', 'Reduce motion in the app, or follow your system setting.', 'sel', 'System', ['System', 'Reduced'], 'Accessibility'],
    ['contrast', 'Contrast', 'Increase color contrast for text and UI, or follow your system setting.', 'sel', 'System', ['System', 'Increased']],
    ['popups', 'Popups', 'Keep popups on screen until you close them. Otherwise, they are automatically dismissed after a few seconds.', 'sel', 'Auto-dismiss', ['Auto-dismiss', 'On-screen']],
  ] },
  time: { title: 'Time and focus', rows: [
    ['tEvery', 'Break reminders', 'A nudge to take a break from your screen.', 'seg', 'Off', ['Off', '30 min', '60 min', '90 min']],
    ['tQuietOn', 'Quiet hours', 'No reminders during these hours.', 'toggle', false],
    ['tFrom', 'Quiet from', '', 'time', '22:00'],
    ['tTo', 'Quiet until', '', 'time', '07:00'],
  ] },
};
const PREF0 = { mUse: true, mNotes: '' };
Object.values(DEFS).forEach((d) => d.rows.forEach((r) => { PREF0[r[0]] = r[4]; }));
const APPLY = ['theme', 'font', 'rfont', 'width', 'motion', 'contrast', 'accent'];

export function applyAppearance() {
  const pr = read(LS.prefs, PREF0);
  const root = document.documentElement;
  const sysLight = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches);
  const light = pr.theme === 'Light' || (pr.theme === 'System' && sysLight);
  root.style.fontSize = '';
  { const A = ACCENTS[pr.accent]; if (A) root.style.setProperty('--st-acc', A); else root.style.removeProperty('--st-acc'); }
  root.setAttribute('data-stoic-theme', light ? 'light' : 'dark');
  let st = document.getElementById('stoic-look-style');
  if (!st) { st = document.createElement('style'); st.id = 'stoic-look-style'; document.head.appendChild(st); }
  const ff = FONTS[pr.font];
  const rf = RFONTS[pr.rfont];
  const wd = WIDTHS[pr.width];
  const fl = [];
  if (light) fl.push('invert(1) hue-rotate(180deg) brightness(1.07)');
  if (pr.contrast === 'Increased') fl.push('contrast(1.25)');
  st.textContent = (ff ? '#root,#root *,body,input,textarea,button,select{font-family:' + ff + ' !important}' : '')
    + (rf ? '.answer-smooth,.answer-smooth *,.prose,[class*="prose"],[class*="markdown"],[class*="Markdown"],[data-response]{font-family:' + rf + ' !important}' : '')
    + (wd ? '.answer-smooth{max-width:none !important}.max-w-3xl,.max-w-4xl,[data-chat-col]{max-width:' + wd + ' !important}' : '')
    + (pr.motion === 'Reduced' ? '*,*::before,*::after{animation-duration:.001ms !important;animation-iteration-count:1 !important;transition-duration:.001ms !important;scroll-behavior:auto !important}' : '')
    + (light ? 'html{background:#0d0d0c}' : '')
    + (fl.length ? 'html{filter:' + fl.join(' ') + '}' : '')
    + (light ? 'img,video,canvas,picture,iframe,svg image,[style*="background-image"],.ca-logo{filter:invert(1) hue-rotate(180deg)}.ca-logo img{filter:none !important}.sc-box{filter:invert(1) hue-rotate(180deg) !important;--sc-bg:#f6f5f2;--sc-hd:#f6f5f2;--sc-bd:#e4e2dc;--sc-hb:1px solid transparent;--sc-mut:#6b6a66;--sc-ok:#1a7f37;--sc-sb:#c9c7c0;--sc-plain:#2b2b2a;--sc-keyword:#a626a4;--sc-function:#4078f2;--sc-string:#50a14f;--sc-number:#b76b01;--sc-comment:#9a9a96;--sc-variable:#3b6fb6;--sc-type:#b3780a;--sc-op:#0184bc;--sc-tag:#c4412b;--sc-attr:#b76b01;--sc-punct:#7a7a76}.sg-img img,.sg-img.ok img,img.gen-under{filter:invert(1) hue-rotate(180deg) !important}.sg-hov{filter:invert(1) hue-rotate(180deg) !important}.sg-hov img{filter:none !important}.ps-hov img{filter:none !important}.ps-ph img,.ps-ph.ok img{filter:invert(1) hue-rotate(180deg) !important}.sg-wrap .sg-img img{object-fit:cover !important;object-position:50% 20% !important}' : '');
}

function findAcct() {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    if (/not signed in/i.test(n.nodeValue) && n.parentElement && !n.parentElement.closest('[data-stoic-menu]')) return n.parentElement;
  }
  return null;
}
const mins = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + m; };
const inQuiet = (a, b) => { const d = new Date(); const now = d.getHours() * 60 + d.getMinutes(); const f = mins(a), t = mins(b); return f <= t ? now >= f && now < t : now >= f || now < t; };

const CSS = `
.st-menu{position:fixed;left:12px;bottom:70px;width:268px;background:#1c1c1c;border:1px solid #2e2e2e;border-radius:14px;padding:6px;box-shadow:0 14px 44px rgba(0,0,0,.85);z-index:9999;color:#ececea}
.st-mh{padding:8px 10px 6px;font-size:12px;color:#8d8d96}
.st-sep{height:1px;background:#2a2a2a;margin:6px 4px}
.st-sub{position:absolute;left:calc(100% + 8px);bottom:-6px;width:210px;background:#1c1c1c;border:1px solid #2e2e2e;border-radius:14px;padding:6px;box-shadow:0 14px 44px rgba(0,0,0,.85)}
.st-item{display:flex;align-items:center;gap:12px;width:100%;padding:9px 10px;border-radius:8px;font-size:14px;color:#ececea;text-align:left;background:none;border:0;cursor:pointer}
.st-item:hover{background:#2a2a2a}
.st-item svg{color:#9a9aa2;flex-shrink:0}
.st-grow{flex:1}
.st-dim{color:#9a9aa2;font-size:13px}
.st-ov{position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px;z-index:10000}
.st-panel{display:flex;flex-direction:column;width:100%;max-width:1040px;height:80vh;max-height:720px;background:#1c1c1c;border:1px solid #2e2e2e;border-radius:16px;overflow:hidden;color:#ececea;box-shadow:0 24px 70px rgba(0,0,0,.9)}
.st-top{display:flex;align-items:center;justify-content:space-between;padding:16px 22px;font-size:15px;font-weight:600;flex-shrink:0}
.st-x{background:none;border:0;color:#9a9aa2;cursor:pointer;display:flex;padding:2px}
.st-x:hover{color:#ececea}
.st-main{display:flex;flex:1;min-height:0;border-top:1px solid #2a2a2a}
.st-nav{width:232px;flex-shrink:0;padding:14px 14px 12px;border-right:1px solid #2a2a2a;display:flex;flex-direction:column;gap:2px;overflow-y:auto}
.st-ns{position:relative;margin-bottom:10px}
.st-ns svg{position:absolute;left:11px;top:10px;color:#9a9aa2}
.st-ns input{width:100%;box-sizing:border-box;background:#262626;border:1px solid transparent;border-radius:9px;padding:8px 10px 8px 34px;font-size:14px;color:#ececea;outline:none}
.st-ns input:focus{border-color:#7C83DB}
.st-nsep{height:1px;background:#2a2a2a;margin:10px 4px}
.st-nend{margin-top:auto;padding-top:8px}
.st-nb{display:flex;align-items:center;gap:11px;width:100%;padding:9px 12px;border-radius:9px;font-size:14px;color:#c9c9ce;background:none;border:0;cursor:pointer;text-align:left;white-space:nowrap}
.st-nb:hover{background:#242424}
.st-nb.on{background:#2e2e2e;color:#fff}
.st-nb svg{flex-shrink:0}
.st-body{flex:1;overflow-y:auto;padding:26px 30px 30px}
.st-wrap{max-width:760px;margin:0 auto}
.st-h{font-size:18px;font-weight:600;margin:0 0 12px}
.st-gh{font-size:16px;font-weight:600;margin:0 0 4px}
.st-gh.n{margin-top:34px}
.st-row{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:15px 0;border-bottom:1px solid #2a2a2a}
.st-list>.st-row:last-child{border-bottom:0}
.st-t{font-size:14px;font-weight:500}
.st-in{width:100%;background:#262626;border:1px solid #333;border-radius:10px;padding:9px 12px;font-size:14px;color:#ececea;outline:none;margin-top:4px;box-sizing:border-box;color-scheme:dark}
.st-in:focus{border-color:#7C83DB}
.st-rin{width:240px;margin:0}
.st-lab{font-size:13px;color:#9a9aa2;display:block;margin-top:16px}
.st-seg{display:inline-flex;border:1px solid #333;border-radius:10px;overflow:hidden;flex-shrink:0}
.st-seg button{padding:6px 12px;font-size:13px;background:#262626;color:#9a9aa2;border:0;cursor:pointer;white-space:nowrap}
.st-seg button.on{background:#7C83DB;color:#fff}
.st-ti{display:inline-flex;gap:2px;padding:3px;border-radius:10px;background:#262626;flex-shrink:0}
.st-ti button{display:flex;align-items:center;justify-content:center;width:32px;height:28px;border:0;border-radius:8px;background:none;color:#9a9aa2;cursor:pointer}
.st-ti button:hover{color:#fff}
.st-ti button.on{background:#3a3a3a;color:#fff}
.st-tg{width:40px;height:22px;border-radius:11px;background:#3a3a3a;position:relative;border:0;cursor:pointer;flex-shrink:0}
.st-tg.on{background:#7C83DB}
.st-tg i{position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .15s}
.st-tg.on i{left:21px}
.st-btn{padding:7px 14px;font-size:14px;border-radius:10px;border:1px solid #333;background:none;color:#ececea;cursor:pointer;display:inline-flex;align-items:center;gap:8px;flex-shrink:0}
.st-btn:hover{background:#2a2a2a}
.st-primary{background:#7C83DB;border-color:#7C83DB;color:#fff;margin-top:18px}
.st-primary:hover{filter:brightness(1.1);background:#7C83DB}
.st-danger{color:#f87171;border-color:rgba(248,113,113,.4)}
.st-card{border:1px solid #2e2e2e;border-radius:14px;padding:18px;background:#202020}
.st-empty{border:1px dashed #333;border-radius:14px;padding:28px;text-align:center;color:#9a9aa2;font-size:14px}
.st-sel{position:relative;flex-shrink:0}
.st-selb{display:inline-flex;align-items:center;gap:6px;padding:6px 0 6px 10px;border:0;background:none;color:#ececea;font-size:14px;cursor:pointer}
.st-selb:hover{color:#fff}
.st-selb svg{color:#9a9aa2}
.st-selm{position:absolute;right:0;top:calc(100% + 4px);min-width:180px;background:#262626;border:1px solid #363636;border-radius:10px;padding:4px;box-shadow:0 12px 34px rgba(0,0,0,.7);z-index:5}
.st-selo{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;padding:8px 10px;border-radius:7px;background:none;border:0;color:#ececea;font-size:14px;cursor:pointer;text-align:left}
.st-selo:hover{background:#333}
.st-lang{width:100%;max-width:660px;background:#1f1f1f;border:1px solid #333;border-radius:16px;padding:18px 18px 8px;color:#ececea;box-shadow:0 24px 70px rgba(0,0,0,.9)}
.st-lsearch{position:relative;margin-bottom:12px}
.st-lsearch svg{position:absolute;left:12px;top:12px;color:#9a9aa2}
.st-lsearch input{width:100%;box-sizing:border-box;background:#161616;border:1px solid #333;border-radius:10px;padding:10px 12px 10px 36px;font-size:14px;color:#ececea;outline:none}
.st-lsearch input:focus{border-color:#7C83DB;box-shadow:0 0 0 1px #7C83DB}
.st-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:2px 10px;max-height:52vh;overflow-y:auto;padding-bottom:10px}
.st-lg{text-align:left;padding:10px 12px;border-radius:9px;border:0;background:none;color:#ececea;font-size:14px;cursor:pointer}
.st-lg:hover{background:#2a2a2a}
.st-lg.on{background:#2a2a2a}
.st-toast{position:fixed;left:50%;bottom:32px;transform:translateX(-50%);background:#1c1c1c;border:1px solid #2e2e2e;color:#ececea;padding:10px 18px;border-radius:12px;font-size:14px;z-index:10002;box-shadow:0 10px 30px rgba(0,0,0,.8);cursor:pointer}
.st-av{width:34px;height:34px;border-radius:50%;background:#7C83DB;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:14px}
kbd.st-k{padding:3px 8px;font-size:12px;border-radius:6px;border:1px solid #333;color:#9a9aa2}
.ca-chips{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 4px}
.ca-chip{padding:6px 14px;border-radius:999px;font-size:13px;border:0;background:#262626;color:#9a9aa2;cursor:pointer}
.ca-chip.on{background:#ececea;color:#0a0a0a}
.ca-h{display:flex;justify-content:space-between;align-items:center;margin:24px 0 6px;font-size:14px;font-weight:600}
.ca-link{background:none;border:0;color:#9a9aa2;font-size:12px;cursor:pointer}
.ca-link:hover{color:#ececea}
.ca-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px 28px}
.ca-app{display:flex;align-items:center;gap:12px;padding:8px 0;min-width:0}
.ca-logo{width:34px;height:34px;border-radius:9px;background:#262626;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:14px;font-weight:600}
.ca-logo img{width:22px;height:22px;border-radius:4px}
.ca-txt{min-width:0;flex:1}
.ca-n{font-size:14px;font-weight:500}
.ca-d{font-size:12px;color:#9a9aa2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media(max-width:700px){.st-panel{height:92vh;max-height:none}.st-main{flex-direction:column}.st-nav{width:auto;flex-direction:row;overflow-x:auto;border-right:0;border-bottom:1px solid #2a2a2a}.st-ns,.st-nsep{display:none}.st-nend{margin:0;padding:0}.st-nb{width:auto}.st-grid{grid-template-columns:repeat(2,1fr)}.st-body{padding:18px}.ca-grid{grid-template-columns:1fr}.st-rin{width:150px}}
`;

const CSS_ACC = CSS.split('#7C83DB').join('var(--st-acc,#7C83DB)');
const NAV = [
  [['account', 'Account', User], ['billing', 'Billing', CreditCard]],
  [['general', 'General', Settings], ['appearance', 'Appearance', Palette], ['notifications', 'Notifications', Bell], ['privacy', 'Privacy', Shield], ['capabilities', 'Capabilities', Wrench], ['memory', 'Memory', Brain], ['time', 'Time and focus', Clock]],
  [['connectors', 'Connect apps', Plug], ['skills', 'Skills', Sparkles], ['plugins', 'Plugins', Puzzle]],
  [['api', 'API keys', Key], ['about', 'Shortcuts and about', Info]],
];

const APPS = [
  ['Gmail', 'gmail', 'EA4335', 'Search inbox, summarize and draft emails', 'Apps', 'gmail.com'],
  ['Google Drive', 'googledrive', '4285F4', 'Find files and answers in your Drive', 'Apps', 'drive.google.com'],
  ['Google Calendar', 'googlecalendar', '4285F4', 'Check your schedule and plan your day', 'Apps', 'calendar.google.com'],
  ['GitHub', 'github', 'ffffff', 'Look up code, issues and pull requests', 'Developer', 'github.com'],
  ['Notion', 'notion', 'ffffff', 'Search your pages, docs and notes', 'Apps', 'notion.so'],
  ['Slack', 'slack', 'E01E5A', 'Read channels and send messages', 'Apps', 'slack.com'],
  ['Trello', 'trello', '0052CC', 'Boards, lists and cards', 'Apps', 'trello.com'],
  ['Asana', 'asana', 'F06A6A', 'Tasks and project tracking', 'Apps', 'asana.com'],
  ['Dropbox', 'dropbox', '0061FF', 'Files and shared folders', 'Apps', 'dropbox.com'],
  ['Zoom', 'zoom', '0B5CFF', 'Meetings and recordings', 'Apps', 'zoom.us'],
  ['Discord', 'discord', '5865F2', 'Servers and messages', 'Apps', 'discord.com'],
  ['Telegram', 'telegram', '26A5E4', 'Chats and channels', 'Apps', 'telegram.org'],
  ['GitLab', 'gitlab', 'FC6D26', 'Repos, merge requests and pipelines', 'Developer', 'gitlab.com'],
  ['Vercel', 'vercel', 'ffffff', 'Deployments and domains', 'Developer', 'vercel.com'],
  ['Supabase', 'supabase', '3FCF8E', 'Database, auth and storage', 'Developer', 'supabase.com'],
  ['Cloudflare', 'cloudflare', 'F38020', 'DNS, workers and CDN', 'Developer', 'cloudflare.com'],
  ['Linear', 'linear', '5E6AD2', 'Issues and sprints', 'Developer', 'linear.app'],
  ['Figma', 'figma', 'F24E1E', 'Design files and comments', 'Developer', 'figma.com'],
  ['Jira', 'jira', '0052CC', 'Tickets and boards', 'Developer', 'atlassian.com'],
  ['Stripe', 'stripe', '635BFF', 'Payments and invoices', 'Finance', 'stripe.com'],
  ['PayPal', 'paypal', '4D8FD6', 'Payments and transactions', 'Finance', 'paypal.com'],
  ['Razorpay', 'razorpay', '3395FF', 'Indian payments and payouts', 'Finance', 'razorpay.com'],
  ['CoinGecko', 'coingecko', '8DC63F', 'Live crypto prices', 'Finance', 'coingecko.com'],
  ['Shopify', 'shopify', '7AB55C', 'Store orders and products', 'Finance', 'shopify.com'],
  ['Google Analytics', 'googleanalytics', 'E37400', 'Traffic and audience reports', 'Analytics', 'analytics.google.com'],
  ['Google Sheets', 'googlesheets', '34A853', 'Spreadsheets and data', 'Analytics', 'sheets.google.com'],
  ['Airtable', 'airtable', '18BFFF', 'Bases and records', 'Analytics', 'airtable.com'],
  ['Mixpanel', 'mixpanel', '7856FF', 'Product analytics', 'Analytics', 'mixpanel.com'],
  ['MongoDB', 'mongodb', '47A248', 'Collections and queries', 'Analytics', 'mongodb.com'],
  ['Google Ads', 'googleads', '4285F4', 'Campaigns and spend', 'Advertising', 'ads.google.com'],
  ['Meta Ads', 'meta', '0866FF', 'Facebook and Instagram ads', 'Advertising', 'facebook.com'],
  ['X Ads', 'x', 'ffffff', 'Promoted posts and reports', 'Advertising', 'x.com'],
  ['LinkedIn Ads', 'linkedin', '0A66C2', 'B2B campaigns', 'Advertising', 'linkedin.com'],
  ['HubSpot', 'hubspot', 'FF7A59', 'CRM and marketing', 'Advertising', 'hubspot.com'],
];

function Seg({ value, options, onChange }) {
  return (<div className="st-seg">{options.map((o) => (<button key={o} className={value === o ? 'on' : ''} onClick={() => onChange(o)}>{o}</button>))}</div>);
}
function ThemeIcons({ value, onChange }) {
  const o = [['System', Monitor], ['Light', Sun], ['Dark', Moon]];
  return (<div className="st-cards">{o.map(([n, I]) => (<button key={n} title={n} className={value === n ? 'on' : ''} onClick={() => onChange(n)}><I size={20} />{n}</button>))}</div>);
}
function Sel({ value, options, onChange }) {
  const [o, setO] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!o) return undefined;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setO(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [o]);
  return (
    <div className="st-sel" ref={ref}>
      <button className="st-selb" onClick={() => setO(!o)}>{value}<ChevronDown size={14} /></button>
      {o && (
        <div className="st-selm">
          {options.map((x) => (<button key={x} className="st-selo" onClick={() => { onChange(x); setO(false); }}>{x}{value === x && <Check size={14} />}</button>))}
        </div>
      )}
    </div>
  );
}
function Row({ title, hint, children }) {
  return (
    <div className="st-row">
      <div style={{ minWidth: 0 }}><div className="st-t">{title}</div>{hint && <div className="st-dim" style={{ marginTop: 3 }}>{hint}</div>}</div>
      {children}
    </div>
  );
}
function Item({ icon: I, label, right, onClick }) {
  return (<button className="st-item" onClick={onClick}><I size={16} /><span className="st-grow">{label}</span>{right}</button>);
}

function Logo({ a }) {
  const [step, setStep] = useState(0);
  if (step === 0) return <img alt="" src={'https://www.google.com/s2/favicons?domain=' + a[5] + '&sz=64'} onError={() => setStep(1)} />;
  if (step === 1) return <img alt="" src={'https://www.google.com/s2/favicons?domain=' + a[5] + '&sz=64'} onError={() => setStep(2)} />;
  return <span>{a[0][0]}</span>;
}

function ConnectApps({ onConnect }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const cats = ['All', ...Array.from(new Set(APPS.map((a) => a[4])))];
  const hit = APPS.filter((a) => (cat === 'All' || a[4] === cat) && (a[0] + ' ' + a[3]).toLowerCase().includes(q.toLowerCase()));
  const row = (a) => (
    <div key={a[0]} className="ca-app">
      <span className="ca-logo"><Logo a={a} /></span>
      <div className="ca-txt"><div className="ca-n">{a[0]}</div><div className="ca-d">{a[3]}</div></div>
      <button className="st-btn" onClick={() => onConnect(a[0])}>Connect</button>
    </div>
  );
  const grid = (list) => <div className="ca-grid">{list.map(row)}</div>;
  const browsing = cat === 'All' && !q;
  return (
    <>
      <div className="st-lsearch" style={{ marginBottom: 0 }}>
        <Search size={15} />
        <input placeholder="Search apps" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="ca-chips">{cats.map((c) => (<button key={c} className={'ca-chip ' + (cat === c ? 'on' : '')} onClick={() => setCat(c)}>{c}</button>))}</div>
      {browsing ? (<>
        <div className="ca-h"><span>Recommended for you</span></div>
        {grid(APPS.slice(0, 6))}
        {cats.slice(1).map((c) => (
          <div key={c}>
            <div className="ca-h"><span>{c}</span><button className="ca-link" onClick={() => setCat(c)}>View all</button></div>
            {grid(APPS.filter((a) => a[4] === c).slice(0, 4))}
          </div>
        ))}
      </>) : (hit.length ? <div style={{ marginTop: 14 }}>{grid(hit)}</div> : <div className="st-empty" style={{ marginTop: 14 }}>No apps found</div>)}
    </>
  );
}

const PROVIDER = { 'Gmail': 'google', 'Google Drive': 'google', 'Google Calendar': 'google', 'Google Sheets': 'google', 'GitHub': 'github', 'Notion': 'notion', 'Slack': 'slack' };
const CAT_ORDER = ['Advertising', 'Analytics', 'Apps', 'Developer', 'Finance'];

function ConnectAppsPro({ say }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [conn, setConn] = useState(new Set());
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let dead = false;
    connectorsApi.list().then((r) => {
      const arr = Array.isArray(r) ? r : ((r && (r.connectors || r.data)) || []);
      const s = new Set();
      arr.forEach((x) => {
        if (typeof x === 'string') s.add(x.toLowerCase());
        else if (x && x.connected !== false) s.add(String(x.provider || x.id || x.name || '').toLowerCase());
      });
      if (!dead) { setConn(s); setLoaded(true); }
    }).catch(() => { if (!dead) setLoaded(true); });
    return () => { dead = true; };
  }, []);
  const isLive = (a) => { const pv = PROVIDER[a[0]]; return pv ? conn.has(pv) : false; };
  const count = APPS.filter(isLive).length;
  const click = (a) => {
    const pv = PROVIDER[a[0]];
    if (!pv) { say(a[0] + ' is coming soon'); return; }
    if (conn.has(pv)) {
      connectorsApi.disconnect(pv).then(() => { const n = new Set(conn); n.delete(pv); setConn(n); say(a[0] + ' disconnected'); }).catch(() => say('Could not disconnect'));
      return;
    }
    try {
      if (pv === 'github') connectorsApi.connectGithub();
      else if (pv === 'notion') connectorsApi.connectNotion();
      else if (pv === 'slack') connectorsApi.connectSlack();
      else connectorsApi.connectGoogle();
    } catch (e) { say('Could not start sign-in. Is the backend running?'); }
  };
  const row = (a) => (
    <div key={a[0]} className="ca-app">
      <span className="ca-logo"><Logo a={a} /></span>
      <div className="ca-txt"><div className="ca-n">{a[0]}</div><div className="ca-d">{a[3]}</div></div>
      <button className="st-btn" onClick={() => click(a)}>{isLive(a) ? 'Connected' : 'Connect'}</button>
    </div>
  );
  const grid = (list) => <div className="ca-grid">{list.map(row)}</div>;
  const hit = APPS.filter((a) => (cat === 'All' || a[4] === cat) && (a[0] + ' ' + a[3]).toLowerCase().includes(q.toLowerCase()));
  const browsing = cat === 'All' && !q;
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <h2 className="st-h" style={{ margin: 0 }}>Connect Apps</h2>
        <span className="st-dim">{loaded ? count : '-'} connected</span>
      </div>
      <div className="st-lsearch" style={{ marginBottom: 0 }}>
        <Search size={15} />
        <input placeholder="Search apps" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="ca-chips">{['All', ...CAT_ORDER].map((c) => (<button key={c} className={'ca-chip ' + (cat === c ? 'on' : '')} onClick={() => setCat(c)}>{c}</button>))}</div>
      {browsing ? (<>
        <div className="ca-h"><span>Recommended for you</span></div>
        {grid(APPS.slice(0, 6))}
        {CAT_ORDER.map((c) => (
          <div key={c}>
            <div className="ca-h"><span>{c}</span><button className="ca-link" onClick={() => setCat(c)}>View all</button></div>
            {grid(APPS.filter((a) => a[4] === c).slice(0, 4))}
          </div>
        ))}
      </>) : (hit.length ? <div style={{ marginTop: 14 }}>{grid(hit)}</div> : <div className="st-empty" style={{ marginTop: 14 }}>No apps found</div>)}
    </>
  );
}

export default function SettingsHost() {
  const [menu, setMenu] = useState(false);
  const [sub, setSub] = useState(false);
  const [out, setOut] = useState(true);
  const [open, setOpen] = useState(false);
  const [sec, setSec] = useState('general');
  const [langOpen, setLangOpen] = useState(false);
  const [q, setQ] = useState('');
  const [ns, setNs] = useState('');
  const [toast, setToast] = useState('');
  const [lang, setLang] = useState(() => read(LS.lang, { native: 'English', name: 'English' }));
  const [pr, setPr] = useState(() => read(LS.prefs, PREF0));
  const [p, setP] = useState(() => read(LS.profile, { name: '', call: '', work: '', inst: '' }));
  const [saved, setSaved] = useState(false);
  const acct = useRef(null);

  const say = (t) => { setToast(t); setTimeout(() => { if (read(LS.prefs, PREF0).popups !== 'On-screen') setToast(''); }, 2600); };
  const setPref = (k, v) => {
    const n = { ...pr, [k]: v }; setPr(n); write(LS.prefs, n);
    if (APPLY.includes(k)) applyAppearance();
    if (k === 'tEvery' && v !== 'Off' && window.Notification && Notification.permission === 'default') Notification.requestPermission();
  };

  useEffect(() => {
    applyAppearance();
    const m = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
    const h = () => applyAppearance();
    if (m && m.addEventListener) m.addEventListener('change', h);
    return () => { if (m && m.removeEventListener) m.removeEventListener('change', h); };
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (window.__stoicPass) return;
      if (e.target.closest('[data-stoic-menu]')) return;
      if (false) {
        e.stopPropagation(); e.preventDefault();
        acct.current = e.target;
        setOut(!!findAcct());
        setMenu((m) => !m); setSub(false);
        return;
      }
      setMenu(false);
    };
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === ',') { e.preventDefault(); setOpen(true); }
      if (e.key === 'Escape') { setMenu(false); setOpen(false); setLangOpen(false); }
    };
    window.addEventListener('stoic:language', () => { setOpen(false); setLangOpen(true); });
    document.addEventListener('click', onClick, true);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', onClick, true); document.removeEventListener('keydown', onKey); };
  }, []);

  useEffect(() => {
    const m = { '30 min': 30, '60 min': 60, '90 min': 90 }[pr.tEvery];
    if (!m) return undefined;
    const id = setInterval(() => {
      if (pr.tQuietOn && inQuiet(pr.tFrom, pr.tTo)) return;
      say('Time for a short break. Stand up and stretch.');
      try { if (window.Notification && Notification.permission === 'granted') new Notification('Stoic', { body: 'Time for a short break.' }); } catch (e) { /* ignore */ }
    }, m * 60000);
    return () => clearInterval(id);
  }, [pr.tEvery, pr.tQuietOn, pr.tFrom, pr.tTo]);

  const go = (s) => { setSec(s); setOpen(true); setMenu(false); };
  const signIn = () => {
    const el = acct.current && document.body.contains(acct.current) ? acct.current : findAcct();
    setMenu(false); setOpen(false);
    if (!el) return;
    window.__stoicPass = true; el.click(); window.__stoicPass = false;
  };
  const logOut = () => {
    Object.keys(localStorage).filter((k) => /^sb-.*-auth-token/.test(k)).forEach((k) => localStorage.removeItem(k));
    location.reload();
  };
  const openApp = (label) => {
    const el = [...document.querySelectorAll('a,button,div,span')].find((n) => !n.closest('[data-stoic-menu]') && n.children.length < 3 && n.textContent.trim() === label);
    if (el) { setOpen(false); el.click(); } else say('Open ' + label + ' from the sidebar');
  };
  const keys = () => Object.keys(localStorage).filter((k) => /^(stoic_|awry_)/.test(k));
  const exportData = () => {
    const o = {}; keys().forEach((k) => { o[k] = localStorage.getItem(k); });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 2)], { type: 'application/json' }));
    a.download = 'stoic-local-data.json'; a.click();
  };
  const clearData = () => {
    if (!confirm('Clear saved settings and local data on this device? Your session id is kept.')) return;
    keys().filter((k) => k !== 'stoic_session_id').forEach((k) => localStorage.removeItem(k));
    location.reload();
  };
  const saveProfile = () => { write(LS.profile, p); setSaved(true); setTimeout(() => setSaved(false), 1600); };

  const ctl = (r) => {
    const v = pr[r[0]];
    if (r[3] === 'toggle') return <button className={'st-tg ' + (v ? 'on' : '')} onClick={() => setPref(r[0], !v)}><i /></button>;
    if (r[3] === 'seg') return <Seg value={v} options={r[5]} onChange={(x) => setPref(r[0], x)} />;
    if (r[0] === 'rfont') return <div className="st-cards">{r[5].map((o) => <button key={o} className={v === o ? 'on' : ''} onClick={() => setPref(r[0], o)}><b style={{ fontFamily: RFONTS[o] || 'inherit' }}>Aa</b>{o === 'Match interface' ? 'Default' : o}</button>)}</div>;
    if (r[3] === 'sel') return <Sel value={v} options={r[5]} onChange={(x) => setPref(r[0], x)} />;
    if (r[3] === 'theme') return <ThemeIcons value={v} onChange={(x) => setPref(r[0], x)} />;
    return <input type="time" className="st-in" style={{ width: 130, marginTop: 0 }} value={v} onChange={(e) => setPref(r[0], e.target.value)} />;
  };

  const def = DEFS[sec];
  const groups = [];
  if (def) def.rows.forEach((r) => { if (r[6] || !groups.length) groups.push({ t: r[6] || '', rows: [] }); groups[groups.length - 1].rows.push(r); });
  const nq = ns.trim().toLowerCase();
  const nav = NAV.map((items) => items.filter((it) => !nq || it[1].toLowerCase().includes(nq))).filter((items) => items.length);

  return (
    <>
      <style>{CSS_ACC}</style>

      {menu && (
        <div data-stoic-menu className="st-menu">
          <div className="st-mh">{out ? 'Not signed in' : 'Your account'}</div>
          <Item icon={Settings} label="Settings" right={<span className="st-dim">Ctrl+,</span>} onClick={() => go('general')} />
          <Item icon={Plug} label="Connect apps" onClick={() => go('connectors')} />
          <Item icon={Globe} label="Language" right={<span className="st-dim">{lang.native}</span>} onClick={() => { setLangOpen(true); setMenu(false); }} />
          <Item icon={HelpCircle} label="Get help" onClick={() => go('about')} />
          <Item icon={Zap} label="Upgrade plan" onClick={() => go('billing')} />
          <div style={{ position: 'relative' }} onMouseEnter={() => setSub(true)} onMouseLeave={() => setSub(false)}>
            <Item icon={Info} label="Learn more" right={<ChevronRight size={14} />} onClick={() => setSub((s) => !s)} />
            {sub && (
              <div className="st-sub">
                <Item icon={Info} label="About Stoic Ultra" onClick={() => go('about')} />
                <Item icon={Shield} label="Privacy" onClick={() => go('privacy')} />
              </div>
            )}
          </div>
          <Item icon={Key} label="Get API keys" onClick={() => go('api')} />
          <div className="st-sep" />
          {out ? <Item icon={LogIn} label="Sign in" onClick={signIn} /> : <Item icon={LogOut} label="Log out" onClick={logOut} />}
        </div>
      )}

      {open && (
        <div className="st-ov" onClick={() => setOpen(false)}>
          <div data-stoic-menu className="st-panel" onClick={(e) => e.stopPropagation()}>
            <div className="st-top"><span>Settings</span><button className="st-x" onClick={() => setOpen(false)}><X size={20} /></button></div>
            <div className="st-main">
              <div className="st-nav">
                <div className="st-ns"><Search size={15} /><input placeholder="Search" value={ns} onChange={(e) => setNs(e.target.value)} /></div>
                {nav.map((items, i) => {
                  const btns = items.map(([id, label, I]) => (<button key={id} className={'st-nb ' + (sec === id ? 'on' : '')} onClick={() => setSec(id)}><I size={16} />{label}</button>));
                  const last = i === nav.length - 1 && nav.length > 1;
                  return (
                    <div key={'g' + i} style={{ display: 'contents' }}>
                      {!nq && !last && <div className="st-gl">{['Account', 'Preferences', 'Workspace'][i]}</div>}
                      {last ? <div className="st-nend"><div className="st-nsep" style={{ marginTop: 0 }} />{btns}</div> : btns}
                    </div>
                  );
                })}
              </div>
              <div className="st-body">
                <div className="st-wrap">

                  {def && (<>
                    {def.title && <h2 className="st-h">{def.title}</h2>}
                    {groups.map((g, gi) => (
                      <div key={gi}>
                        {g.t && <div className={'st-gh ' + (gi > 0 ? 'n' : '')}>{g.t}</div>}
                        <div className="st-list">{g.rows.map((r) => (<Row key={r[0]} title={r[1]} hint={r[2]}>{ctl(r)}</Row>))}</div>
                      </div>
                    ))}
                    {sec === 'privacy' && (
                      <div className="st-list" style={{ marginTop: 16 }}>
                        <Row title="Export local data" hint="Settings and agent picks saved on this device"><button className="st-btn" onClick={exportData}><Download size={14} /> Export</button></Row>
                        <Row title="Clear local data" hint="Removes saved settings from this device"><button className="st-btn st-danger" onClick={clearData}><Trash2 size={14} /> Clear</button></Row>
                      </div>
                    )}
                    {sec === 'time' && <button className="st-btn" style={{ marginTop: 16 }} onClick={() => say('Time for a short break. Stand up and stretch.')}>Test reminder</button>}
                  </>)}

                  {sec === 'general' && (<>
                    <h2 className="st-h">General</h2>
                    <div className="st-list">
                      <Row title="Full name"><input className="st-in st-rin" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></Row>
                      <Row title="What should Stoic call you?"><input className="st-in st-rin" value={p.call} onChange={(e) => setP({ ...p, call: e.target.value })} /></Row>
                      <Row title="What best describes your work?"><Sel value={p.work || 'Select'} options={['Student', 'Engineer', 'Designer', 'Founder', 'Other']} onChange={(x) => setP({ ...p, work: x })} /></Row>
                      <Row title="Language" hint={lang.name}><button className="st-btn" onClick={() => setLangOpen(true)}>{lang.native}</button></Row>
                    </div>
                    <label className="st-lab">Instructions for Stoic</label>
                    <textarea rows={4} className="st-in" style={{ resize: 'none' }} value={p.inst} onChange={(e) => setP({ ...p, inst: e.target.value })} placeholder="Keep answers short, use simple English..." />
                    <button className="st-btn st-primary" onClick={saveProfile}>{saved ? 'Saved' : 'Save'}</button>
                  </>)}

                  {sec === 'account' && (<>
                    <h2 className="st-h">Account</h2>
                    <div className="st-list" style={{ marginBottom: 18 }}>
                      <Row title="Profile photo" hint="Shown next to your name"><span className="st-av">{(p.call || p.name || 'S').slice(0, 1).toUpperCase()}</span></Row>
                      <Row title="Full name"><input className="st-in st-rin" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} onBlur={saveProfile} /></Row>
                      <Row title="What should Stoic call you?"><input className="st-in st-rin" value={p.call} onChange={(e) => setP({ ...p, call: e.target.value })} onBlur={saveProfile} /></Row>
                      <Row title={(/Edg/.test(navigator.userAgent) ? 'Edge' : /Chrome/.test(navigator.userAgent) ? 'Chrome' : 'Browser') + ' on ' + (/Windows/.test(navigator.userAgent) ? 'Windows' : /Mac/.test(navigator.userAgent) ? 'macOS' : 'this device')} hint="Where you are logged in"><span className="st-dim">Active now</span></Row>
                    </div>
                    <div className="st-card">
                      <div className="st-t">{findAcct() ? 'You are not signed in' : 'You are signed in'}</div>
                      <div className="st-dim" style={{ marginTop: 4 }}>{findAcct() ? 'Sign in to keep your chats and agents across devices.' : 'Your chats and agents sync to your account.'}</div>
                      {findAcct()
                        ? <button className="st-btn st-primary" onClick={signIn}><LogIn size={14} /> Sign in</button>
                        : <button className="st-btn st-danger" style={{ marginTop: 18 }} onClick={logOut}><LogOut size={14} /> Log out</button>}
                    </div>
                    <div className="st-gh n">App</div>
                    <div className="st-list"><Row title="Language" hint={lang.name}><button className="st-btn" onClick={() => setLangOpen(true)}>{lang.native}</button></Row></div>
                    <div className="st-gh n">Plan</div>
                    <div className="st-list"><Row title="Free"><button className="st-btn" onClick={() => setSec('billing')}>Upgrade</button></Row></div>
                  </>)}

                  {sec === 'billing' && (<>
                    <h2 className="st-h">Billing</h2>
                    <div className="st-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div><div className="st-t">Free plan</div><div className="st-dim">Try Stoic Ultra</div></div>
                        <button className="st-btn" style={{ background: '#ececea', color: '#000', borderColor: '#ececea' }} onClick={() => say('Paid plans are not open yet.')}>Upgrade plan</button>
                      </div>
                      <div className="st-sep" />
                      {['Search with live sources', 'Resume and ATS checks', 'Games, apps and 3D scenes in chat', 'Agents and the Awry ad maker', 'Connect GitHub, Notion and Slack'].map((f2) => (
                        <div key={f2} style={{ display: 'flex', gap: 10, fontSize: 14, padding: '5px 0' }}><Check size={15} color="#7C83DB" />{f2}</div>
                      ))}
                    </div>
                  </>)}

                  {sec === 'memory' && (<>
                    <h2 className="st-h">Memory</h2>
                    <div className="st-list"><Row title="Use memory" hint="Let Stoic use the notes below."><button className={'st-tg ' + (pr.mUse ? 'on' : '')} onClick={() => setPref('mUse', !pr.mUse)}><i /></button></Row></div>
                    <label className="st-lab">Things Stoic should remember about you</label>
                    <textarea rows={7} className="st-in" style={{ resize: 'vertical' }} value={pr.mNotes} onChange={(e) => setPref('mNotes', e.target.value)} placeholder="I am a student. I prefer short answers..." />
                  </>)}

                  {sec === 'connectors' && (<>
                    <ConnectAppsPro say={say} />
                  </>)}

                  {sec === 'skills' && (<><h2 className="st-h">Skills</h2><div className="st-empty">Skills teach Stoic how you work. They are not available yet.</div></>)}

                  {sec === 'plugins' && (<>
                    <h2 className="st-h">Plugins</h2>
                    <div className="st-card"><div className="st-t">Add your first plugin</div><div className="st-dim" style={{ marginTop: 4 }}>Connect your apps so Stoic can read and act on them.</div>
                      <button className="st-btn st-primary" onClick={() => openApp('Plugins')}>Open Plugins</button></div>
                  </>)}

                  {sec === 'api' && (<><h2 className="st-h">API keys</h2><div className="st-empty">API access to Stoic is not open yet. You will create keys here.</div></>)}

                  {sec === 'about' && (<>
                    <h2 className="st-h">Shortcuts and about</h2>
                    <div className="st-list">
                      <Row title="Open settings"><kbd className="st-k">Ctrl + ,</kbd></Row>
                      <Row title="Close any window"><kbd className="st-k">Esc</kbd></Row>
                      <Row title="Account menu" hint="Click your name at the bottom of the sidebar" />
                    </div>
                    <p className="st-dim" style={{ marginTop: 24, fontSize: 14 }}>Stoic Ultra, an AI search and answer app. <ArrowUpRight size={12} style={{ verticalAlign: 'middle' }} /></p>
                  </>)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {langOpen && (
        <div className="st-ov" style={{ zIndex: 10001 }} onClick={() => setLangOpen(false)}>
          <div data-stoic-menu className="st-lang" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: 17, fontWeight: 600, margin: 0 }}>Choose your language</h3>
              <button className="st-x" onClick={() => setLangOpen(false)}><X size={20} /></button>
            </div>
            <div className="st-lsearch">
              <Search size={15} />
              <input autoFocus placeholder="Search languages" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="st-grid">
              {LANGS.filter(([n, e]) => (n + e).toLowerCase().includes(q.toLowerCase())).map(([native, name]) => (
                <button key={name} className={'st-lg ' + (lang.name === name ? 'on' : '')} onClick={() => { const v = { native, name }; setLang(v); write(LS.lang, v); setLangOpen(false); }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>{native}{lang.name === name && <Check size={14} />}</div>
                  <div className="st-dim">{name}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {toast && <div className="st-toast" title="Click to close" onClick={() => setToast('')}>{toast}</div>}
    </>
  );
}