import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import GlassCard from './GlassCard';
import { cn } from '@/src/lib/utils';
import { LogOut, Wifi, Crosshair, Clock, CheckCircle2, History, SendHorizontal, ShieldCheck } from 'lucide-react';

interface AttackEntry {
  id: string;
  key: string;
  timestamp: number;
  duration: number;
  endTime: number;
  status: 'Running' | 'Completed';
}

interface DashboardProps {
  accessKey: string;
  expiry: number;
  onLogout: () => void;
  theme: 'light' | 'dark';
  onThemeToggle: () => void;
}

export default function Dashboard({ accessKey, expiry, onLogout, theme, onThemeToggle }: DashboardProps) {
  const [timeLeft, setTimeLeft] = useState(0);
  const [ipPortFilled, setIpPortFilled] = useState(false);
  const [attackSeconds, setAttackSeconds] = useState(60);
  const [isAttacking, setIsAttacking] = useState(false);
  const [history, setHistory] = useState<AttackEntry[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Expiry timer
  useEffect(() => {
    const updateTimeLeft = () => {
      const now = Math.floor(Date.now() / 1000);
      const remaining = Math.max(0, expiry - now);
      setTimeLeft(remaining);
      
      if (remaining <= 0) {
        onLogout();
      }
    };

    updateTimeLeft();
    const interval = setInterval(updateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [expiry, onLogout]);

  // Status message timer
  useEffect(() => {
    if (statusMessage) {
      const timer = setTimeout(() => setStatusMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [statusMessage]);

  // Attack timer management
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      let updated = false;
      const newHistory = history.map(entry => {
        if (entry.status === 'Running' && now >= entry.endTime) {
          updated = true;
          return { ...entry, status: 'Completed' as const };
        }
        return entry;
      });

      if (updated) {
        setHistory(newHistory);
        // Check if all attacks are done
        const anyRunning = newHistory.some(e => e.status === 'Running');
        if (!anyRunning) setIsAttacking(false);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [history]);

  const handleFillIpPort = () => {
    setIpPortFilled(true);
    setStatusMessage("IP & PORT FILLED SUCCESSFULLY");
  };

  const startAttack = () => {
    if (!ipPortFilled || isAttacking) return;

    const durationMs = attackSeconds * 1000;
    const now = Date.now();
    
    const newEntry: AttackEntry = {
      id: Math.random().toString(36).substring(2, 9),
      key: accessKey,
      timestamp: now,
      duration: attackSeconds,
      endTime: now + durationMs,
      status: 'Running',
    };

    setHistory([newEntry, ...history]);
    setIsAttacking(true);
  };

  const formatTime = (seconds: number) => {
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    
    if (d > 0) {
      return `${d}d ${h < 10 ? '0' + h : h}:${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
    }
    
    return `${h > 0 ? h + ':' : ''}${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
  };

  const getAttackTimeRemaining = (endTime: number) => {
    const now = Date.now();
    return Math.max(0, Math.ceil((endTime - now) / 1000));
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 pb-32">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center bg-[var(--card-bg)] p-4 px-6 rounded-[24px] shadow-sm border border-[var(--card-border)] backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full border border-[var(--primary)]/20 p-0.5 bg-white shadow-sm overflow-hidden flex-shrink-0">
              <img 
                src="https://i.postimg.cc/VkvGqLsp/IMG-20260505-214528-586.jpg" 
                alt="Logo" 
                className="w-full h-full object-cover rounded-full"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col">
              <h1 className="font-bold text-[var(--text-main)] tracking-tight leading-none">ANTINA <span className="text-[var(--primary)]">SERVER</span></h1>
              <p className="text-[10px] font-black text-[var(--text-muted)] truncate max-w-[120px] md:max-w-[200px]">ID: {accessKey}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onThemeToggle}
              className="p-2.5 bg-[var(--primary)]/10 text-[var(--primary)] hover:bg-[var(--primary)]/20 transition-all rounded-xl border border-[var(--primary)]/10"
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <button 
              onClick={onLogout}
              className="p-2.5 bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-all rounded-xl border border-red-500/10"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>

        {/* Brand Text */}
        <div className="text-center py-4">
          <h2 className="text-5xl md:text-7xl font-black tracking-tighter text-[var(--text-main)]/10 uppercase select-none">
            ANTINA CHEAT
          </h2>
        </div>

        {/* Key Status */}
        <GlassCard className="flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden border-[var(--primary)]/10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-[var(--primary)] rounded-full flex items-center justify-center p-0.5 shadow-lg shadow-[var(--primary)]/20 border-2 border-white/20">
              <img 
                src="https://i.postimg.cc/VkvGqLsp/IMG-20260505-214528-586.jpg" 
                alt="Logo" 
                className="w-full h-full object-cover rounded-full"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">Key Status</p>
              <h2 className="text-2xl font-black text-[var(--text-main)]">{formatTime(timeLeft)}</h2>
            </div>
          </div>
          <div className={cn(
            "flex items-center gap-2 px-6 py-2 rounded-full border",
            theme === 'light' 
              ? "bg-green-500/10 text-green-600 border-green-500/20" 
              : "bg-red-500/10 text-red-500 border-red-500/20"
          )}>
            <div className={cn(
              "w-2 h-2 rounded-full animate-pulse",
              theme === 'light' ? "bg-green-500" : "bg-red-500"
            )}></div>
            <span className="text-sm font-bold uppercase tracking-wider">Active Subscription</span>
          </div>
        </GlassCard>

        {/* Function Panel */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlassCard className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[var(--accent)]/10 rounded-xl text-[var(--accent)]">
                <Wifi size={20} />
              </div>
              <h3 className="font-bold text-[var(--text-main)]">Connection Panel</h3>
            </div>
            
            <button
              onClick={handleFillIpPort}
              className={cn(
                "w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2",
                ipPortFilled 
                  ? "bg-green-500 text-white shadow-lg shadow-green-500/20" 
                  : "bg-[var(--primary)] text-white glow-button"
              )}
            >
              <Crosshair size={20} />
              {ipPortFilled ? "CONFIGURED" : "FILL IP PORT"}
            </button>

            <AnimatePresence>
              {statusMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-green-100 text-green-700 text-xs font-bold p-3 rounded-xl border border-green-200 text-center uppercase"
                >
                  {statusMessage}
                </motion.div>
              )}
            </AnimatePresence>
          </GlassCard>

          {/* Attack Panel */}
          <GlassCard className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-500/10 rounded-xl text-red-500">
                <SendHorizontal size={20} />
              </div>
              <h3 className="font-bold text-[var(--text-main)]">Attack Panel</h3>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">Duration</p>
                <div className="bg-[var(--primary)]/5 px-3 py-1 rounded-lg text-[var(--primary)] font-bold text-sm">
                  {attackSeconds} <span className="text-[10px] uppercase">Seconds</span>
                </div>
              </div>
              <input
                type="range"
                min="10"
                max="400"
                value={attackSeconds}
                onChange={(e) => setAttackSeconds(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[var(--primary)]"
              />
            </div>

            <button
              onClick={startAttack}
              disabled={!ipPortFilled || isAttacking}
              className={cn(
                "w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2",
                !ipPortFilled || isAttacking
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                  : "bg-slate-900 text-white glow-button hover:bg-black"
              )}
            >
              {isAttacking ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ATTACK RUNNING...
                </>
              ) : (
                <>
                  <SendHorizontal size={20} />
                  CONFIRM ATTACK
                </>
              )}
            </button>
          </GlassCard>
        </div>

        {/* History */}
        <div className="space-y-4">
          <div className="flex items-center gap-3 ml-2">
            <History size={18} className="text-[var(--text-muted)]" />
            <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-[0.2em]">Live History</h3>
          </div>
          
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            <AnimatePresence initial={false}>
              {history.length === 0 ? (
                <div className="text-center py-12 text-[var(--text-muted)]/30 font-medium italic">
                  No attack history available
                </div>
              ) : (
                history.map((entry) => {
                  const remaining = getAttackTimeRemaining(entry.endTime);
                  return (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="bg-[var(--card-bg)] p-5 rounded-2xl border border-[var(--card-border)] shadow-sm flex items-center justify-between gap-4 backdrop-blur-md"
                    >
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center relative overflow-hidden border border-[var(--card-border)] bg-white",
                          entry.status === 'Running' ? "ring-2 ring-[var(--primary)]/20" : ""
                        )}>
                          <img 
                            src="https://i.postimg.cc/VkvGqLsp/IMG-20260505-214528-586.jpg" 
                            alt="Logo" 
                            className={cn(
                              "w-full h-full object-cover transition-opacity",
                              entry.status === 'Running' ? "opacity-40" : "opacity-100"
                            )}
                            referrerPolicy="no-referrer"
                          />
                          {entry.status === 'Running' && (
                            <div className="absolute inset-0 flex items-center justify-center text-[var(--primary)]">
                              <Clock size={20} className="animate-spin-slow" />
                            </div>
                          )}
                          {entry.status === 'Completed' && (
                            <div className="absolute top-0 right-0 p-0.5 bg-green-500 text-white rounded-bl-lg">
                              <CheckCircle2 size={10} />
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col">
                          <p className="text-sm font-bold text-[var(--text-main)]">
                            {entry.status === 'Running' 
                              ? `Attack ends in ${remaining}s` 
                              : `Attack of ${entry.duration}s completed`}
                          </p>
                          <div className="flex items-center gap-2">
                            <p className="text-[9px] font-black text-[var(--primary)] bg-[var(--primary)]/5 px-1.5 py-0.5 rounded border border-[var(--primary)]/10 uppercase">
                              {entry.key}
                            </p>
                            <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-widest">
                              {new Date(entry.timestamp).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      <div className={cn(
                        "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter",
                        entry.status === 'Running' 
                          ? "bg-[var(--primary)]/20 text-[var(--primary)] animate-pulse" 
                          : "bg-green-100 text-green-600"
                      )}>
                        {entry.status}
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </div>

      </div>
    </div>
  );
}
