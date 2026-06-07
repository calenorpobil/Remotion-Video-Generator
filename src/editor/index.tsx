import React from 'react';
import ReactDOM from 'react-dom/client';
import { VideoEditorApp } from './components/App';
import './styles.css';

// Render the Video Editor App
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <VideoEditorApp />
  </React.StrictMode>
);