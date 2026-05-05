import { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Footer from './components/Footer';
import { playFunnySound } from './lib/utils';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [accessKey, setAccessKey] = useState<string>('');
  const [expiry, setExpiry] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    // Global click sound for EVERYTHING
    const handleGlobalClick = () => {
      // Direct call to play sound
      playFunnySound();
    };
    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, []);

  useEffect(() => {
    // Apply theme
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    // Load theme from preference
    const savedTheme = localStorage.getItem('atina_theme') as 'light' | 'dark';
    if (savedTheme) setTheme(savedTheme);

    // Auto login check
    const savedKey = localStorage.getItem('atina_auth_key');
    const savedExpiry = localStorage.getItem('atina_auth_expiry');

    if (savedKey && savedExpiry) {
      const expiryTimestamp = parseInt(savedExpiry);
      const now = Math.floor(Date.now() / 1000);

      if (expiryTimestamp > now) {
        setAccessKey(savedKey);
        setExpiry(expiryTimestamp);
        setIsAuthenticated(true);
      } else {
        // Expired
        localStorage.removeItem('atina_auth_key');
        localStorage.removeItem('atina_auth_expiry');
      }
    }
    setIsLoading(false);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('atina_theme', newTheme);
  };

  const handleLoginSuccess = (key: string, expiryTimestamp: number) => {
    localStorage.setItem('atina_auth_key', key);
    localStorage.setItem('atina_auth_expiry', (expiryTimestamp || 0).toString());
    setAccessKey(key);
    setExpiry(expiryTimestamp || 0);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('atina_auth_key');
    localStorage.removeItem('atina_auth_expiry');
    setIsAuthenticated(false);
    setAccessKey('');
    setExpiry(0);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-12 h-12 border-4 border-[var(--primary)]/20 border-t-[var(--primary)] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="relative font-sans text-[var(--text-main)] bg-background min-h-screen transition-colors duration-300">
      {isAuthenticated ? (
        <Dashboard 
          accessKey={accessKey} 
          expiry={expiry} 
          onLogout={handleLogout} 
          theme={theme}
          onThemeToggle={toggleTheme}
        />
      ) : (
        <div className="relative">
          <button
            onClick={toggleTheme}
            className="fixed top-6 right-6 z-50 p-3 bg-[var(--card-bg)] backdrop-blur-md rounded-2xl border border-[var(--card-border)] shadow-lg text-xl"
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          <Login onLoginSuccess={handleLoginSuccess} />
        </div>
      )}
      <Footer />
    </div>
  );
}

