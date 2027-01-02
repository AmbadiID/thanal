import { AutoHealGuard, startAutoUpdateWatcher } from "./components/AutoHealGuard";
startAutoUpdateWatcher();
import { StrictMode, Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 24, fontFamily: 'sans-serif', color: '#b91c1c', background: '#fef2f2', minHeight: '100vh' }}>
          <h2>App Error</h2>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>{this.state.error.message}</pre>
          <button onClick={() => { localStorage.clear(); window.location.reload(); }} style={{ marginTop: 16, padding: '10px 16px', background: '#e11d48', color: '#fff', border: 'none', borderRadius: 8 }}>
            Reset & Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <AutoHealGuard><App /></AutoHealGuard>
    </ErrorBoundary>
  </StrictMode>,
);
