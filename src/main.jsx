import './accountMenu.js';
import './settingsSkin.js';
import './openSettings.js';
import './helpKeys.js';
import './mobileAlign.js';
import './mobileMenu.js';
import './orbit.js';
import './mobileFit.js';
import './tabTitle.js';
import './quickNotes.js';
import './userBadge.js';
import './authLogos.js';
import './authPage.js';
import './mobilePolish.js';
import './voiceRoute.js';
import './photoRow.js';
import './citeIcons.js';
// removed pink dice loader: import './diceLoader.js';
import './voiceGlow.js';
// scrollMemory off
import './whiteEdit.js';
import './voiceFlag.js';
import './dailyQuote.js';
import './whitePanels.js';
import './voiceActions.js';
import './headsetListen.js';
import './headset.css';
import './hgInvertFix';
import './sourceTalkGuard';
import './hourglassGuard';
import './__fadeFix.css';
import './lib/sidebarClaudeStyle.css';
import './lib/speechShim.js';
import "./components/globalImageZoom.js";
import "./components/smoothChat.js";
import "./components/ImageSide.jsx";
import './storageGuard';
import ErrorBoundary from './components/ErrorBoundary';
import './settingsMount.jsx';
import "./utils/mathRender.js";
import "./utils/fileStash.js";
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import './stoic-theme.css';
import './stoic-accent.js';
import { applyAppearance } from './components/SettingsHost';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <ErrorBoundary><App /></ErrorBoundary>
  </BrowserRouter>
);
try { applyAppearance(); } catch (e) { }
