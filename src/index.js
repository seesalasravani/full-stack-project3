// Entry point for React Application
import React from 'react';
import ReactDOM from 'react-dom/client';
import './App.css';

// Bootstrap CSS - must come before custom CSS
import 'bootstrap/dist/css/bootstrap.min.css';

import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
