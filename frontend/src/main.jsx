import '@fontsource/bricolage-grotesque/700.css';
import '@fontsource/figtree/400.css';
import '@fontsource/figtree/500.css';
import '@fontsource/figtree/600.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { RutaNorteProvider } from './context/RutaNorteContext.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <RutaNorteProvider>
        <App />
      </RutaNorteProvider>
    </BrowserRouter>
  </React.StrictMode>
);
