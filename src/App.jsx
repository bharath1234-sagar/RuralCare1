import React, { useState, useEffect, useRef } from 'react';

// Copy this useEffect into your local src/App.jsx inside the main App component,
// replacing the existing GET /state useEffect.
export function useCrossDeviceSync({ apiBaseUrl, setBackendConnected, hydratedFromServerRef, setDb }) {
  useEffect(() => {
    if (!apiBaseUrl) return;
    let active = true;

    const pullFromServer = async () => {
      try {
        const res = await fetch(`${apiBaseUrl}/state`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        setBackendConnected(true);
        if (data && data.state && typeof data.state === 'object' && Array.isArray(data.state.users)) {
          hydratedFromServerRef.current = true;
          setDb((prev) => {
            const prevStr = JSON.stringify(prev);
            const next = { ...prev, ...data.state };
            return JSON.stringify(next) === prevStr ? prev : next;
          });
        } else {
          hydratedFromServerRef.current = true;
        }
      } catch {
        if (active) setBackendConnected(false);
      }
    };

    pullFromServer();
    const timer = setInterval(pullFromServer, 5000);
    window.addEventListener('focus', pullFromServer);

    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('focus', pullFromServer);
    };
  }, [apiBaseUrl, setBackendConnected, hydratedFromServerRef, setDb]);
}

// Read optional runtime overrides safely (including Vite import.meta.env)
export const readEnvConfig = (key, fallback = '') => {
  try {
   if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
     return String(import.meta.env[key]);
   
    
    }
    const g = typeof globalThis !== 'undefined' ? globalThis : {};
    if (g.__RURALCARE_ENV__ && g.__RURALCARE_ENV__[key]) return String(g.__RURALCARE_ENV__[key]);
    if (g.process && g.process.env && g.process.env[key]) return String(g.process.env[key]);
    if (typeof window !== 'undefined' && window.__RURALCARE_ENV__ && window.__RURALCARE_ENV__[key]) {
      return String(window.__RURALCARE_ENV__[key]);
    }
  } catch {
    // ignore lookup error
  }
  return fallback;
};

export default function App() {
  const [backendConnected, setBackendConnected] = useState(false);
  const [db, setDb] = useState({ users: [] });
  const hydratedFromServerRef = useRef(false);

  // Uses empty string in preview so it doesn't error without a live backend URL
  useCrossDeviceSync({
    apiBaseUrl: '',
    setBackendConnected,
    hydratedFromServerRef,
    setDb
  });

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
        <h1 className="text-lg font-bold text-teal-800">RuralCare Connect — Cross-Device Sync Fix</h1>
        <p className="text-sm text-slate-600">
          The <code className="bg-slate-100 px-1.5 py-0.5 rounded">useEffect</code> error is fixed by importing{' '}
          <code className="bg-slate-100 px-1.5 py-0.5 rounded">useEffect</code> from React.
        </p>
        <p className="text-xs text-slate-500">
          Do not overwrite your full local <code className="bg-slate-100 px-1 rounded">src/App.jsx</code> with this
          preview file. Instead, copy only the <code className="bg-slate-100 px-1 rounded">useEffect</code> block
          inside your local <code className="bg-slate-100 px-1 rounded">src/App.jsx</code> in place of your existing{' '}
          <code className="bg-slate-100 px-1 rounded">GET /state</code> effect.
        </p>
        <div className="pt-2 text-xs font-semibold text-slate-700">
          Preview status: {backendConnected ? 'Connected' : 'Ready (waiting for apiBaseUrl)'} • Users loaded:{' '}
          {db.users.length}
        </div>
      </div>
    </div>
  );
}