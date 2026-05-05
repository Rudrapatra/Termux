import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import GlassCard from './GlassCard';
import TypingAnimation from './TypingAnimation';
import { cn } from '@/src/lib/utils';
import { ExternalLink, ShieldCheck, AlertCircle } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (key: string, expiry: number) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [accessKey, setAccessKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getDeviceId = () => {
    let deviceId = localStorage.getItem('atina_device_id');
    if (!deviceId) {
      deviceId = uuidv4();
      localStorage.setItem('atina_device_id', deviceId);
    }
    return deviceId;
  };

  const handleLogin = async () => {
    if (!accessKey.trim()) {
      setError('PLEASE ENTER AN ACCESS KEY');
      return;
    }

    setIsLoading(true);
    setError(null);

    const deviceId = getDeviceId();

    try {
      const response = await fetch('https://itnvhvamjipxtqwfuezm.supabase.co/functions/v1/validate-key', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          key: accessKey,
          device_id: deviceId,
        }),
      });

      const data = await response.json();
      
      if (data.valid) {
        let expiryTimestamp = 0;
        const serverExpiry = data.expiry || data.expires_at || data.valid_until;
        
        if (serverExpiry) {
          // Check if expiry is a string (date) or number
          const parsed = typeof serverExpiry === 'string' ? Date.parse(serverExpiry) / 1000 : serverExpiry;
          
          // Detect if timestamp is in milliseconds (usually > 10^12)
          if (parsed > 10000000000) {
            expiryTimestamp = Math.floor(parsed / 1000);
          } else {
            expiryTimestamp = Math.floor(parsed);
          }
        } else {
          // Use a default only if no data at all is found. 
          // If the user's key is 5h, the server SHOULD provide it.
          // Changed fallback to 5h to match user expectations if server is silent.
          expiryTimestamp = Math.floor(Date.now() / 1000) + (5 * 3600);
        }
        
        onLoginSuccess(accessKey, expiryTimestamp);
      } else {
        setError('KEY INVALID OR EXPIRED');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('NETWORK ERROR. TRY AGAIN.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background">
      <div className="relative mb-8">
        <div className="w-32 h-32 rounded-full border-4 border-[var(--primary)]/20 p-1 bg-white shadow-2xl relative z-10 overflow-hidden">
          <img 
            src="https://i.postimg.cc/VkvGqLsp/IMG-20260505-214528-586.jpg" 
            alt="ANTINA Logo" 
            className="w-full h-full object-cover rounded-full"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="absolute inset-0 bg-[var(--primary)]/10 rounded-full blur-2xl -z-10 animate-pulse"></div>
      </div>

      <TypingAnimation 
        text="ANTINA SERVER" 
        className="text-2xl font-bold tracking-widest text-[var(--primary)] mb-12 drop-shadow-sm h-8"
      />

      <GlassCard className="w-full max-w-md flex flex-col gap-6 border-[var(--primary)]/10">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider ml-1">
            Access Control
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="Enter Access Key"
              value={accessKey}
              onChange={(e) => setAccessKey(e.target.value)}
              className="w-full bg-[var(--background)] border border-[var(--card-border)] text-[var(--text-main)] rounded-2xl px-6 py-4 outline-none focus:border-[var(--primary)]/50 focus:ring-4 focus:ring-[var(--primary)]/5 transition-all"
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            />
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-500 text-sm font-bold justify-center bg-red-500/5 p-3 rounded-xl border border-red-500/20 animate-shake">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <div className="flex flex-col gap-3">
          <button
            onClick={handleLogin}
            disabled={isLoading}
            className="glow-button w-full bg-[var(--primary)] text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed group shadow-lg shadow-[var(--primary)]/20"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <ShieldCheck size={20} className="group-hover:rotate-12 transition-transform" />
                CONFIRM
              </>
            )}
          </button>
          
          <button
            onClick={() => window.open('https://t.me/antinaseller', '_blank')}
            className="w-full bg-transparent text-[var(--primary)] border-2 border-[var(--primary)]/20 font-bold py-4 rounded-2xl hover:bg-[var(--primary)]/5 transition-colors flex items-center justify-center gap-2"
          >
            <ExternalLink size={18} />
            BUY KEY
          </button>
        </div>
      </GlassCard>
    </div>
  );
}
