import { createRoot } from 'react-dom/client';
import SettingsHost, { applyAppearance } from './components/SettingsHost.jsx';
import { ScheduleRunner } from './components/StoicPages.jsx';

applyAppearance();
const el = document.createElement('div');
el.id = 'stoic-settings-root';
document.body.appendChild(el);
createRoot(el).render(<><SettingsHost /><ScheduleRunner /></>);