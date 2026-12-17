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
