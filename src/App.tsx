/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  BarChart3, 
  ClipboardCheck, 
  Lightbulb, 
  Settings as SettingsIcon,
  Plus,
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronRight,
  Instagram,
  Twitter,
  Youtube,
  Facebook,
  MessageSquare,
  Send,
  X,
  Download,
  Upload,
  RefreshCw,
  Library,
  Zap,
  Activity,
  TrendingUp,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';
import { format, formatDistanceToNow, eachDayOfInterval, subDays, startOfWeek } from 'date-fns';
import { api } from './api';
import { Account, Metric, AuditLog, Insight, Settings, Alert, ScheduledPost, ReadyAsset } from './types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function SystemStatusIndicator({ status, onNavigate }: { status: { youtube: boolean; meta: boolean; gemini: boolean; meta_expired: boolean } | null, onNavigate: (tab: any) => void }) {
  if (!status) return null;

  return (
    <div className="glass-card p-4 border-white/5 bg-white/[0.01] space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[8px] font-black uppercase tracking-widest text-white/20">API Infrastructure</span>
        <div className="flex gap-1">
          <div className={cn("w-1.5 h-1.5 rounded-full", status.youtube ? "bg-emerald-500" : "bg-red-500")} title="YouTube API" />
          <div className={cn("w-1.5 h-1.5 rounded-full", status.meta ? (status.meta_expired ? "bg-amber-500" : "bg-emerald-500") : "bg-red-500")} title="Meta API" />
          <div className={cn("w-1.5 h-1.5 rounded-full", status.gemini ? "bg-emerald-500" : "bg-red-500")} title="Gemini API" />
        </div>
      </div>
      
      {status.meta_expired && (
        <button 
          onClick={() => onNavigate('settings')}
          className="w-full flex items-center gap-2 text-[8px] font-black uppercase tracking-tighter text-amber-400/80 leading-tight hover:text-amber-300 transition-colors"
        >
          <AlertCircle className="w-3 h-3 flex-shrink-0" />
          <span>Meta Token Expired - Update in Settings</span>
        </button>
      )}
      
      {(!status.youtube || !status.meta || !status.gemini) && (
        <button 
          onClick={() => onNavigate('settings')}
          className="w-full flex items-center gap-2 text-[8px] font-black uppercase tracking-tighter text-red-400/80 leading-tight hover:text-red-300 transition-colors"
        >
          <AlertCircle className="w-3 h-3 flex-shrink-0" />
          <span>Missing API Keys - Update in Settings</span>
        </button>
      )}
    </div>
  );
}

function Logo({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      <motion.div 
        animate={{ rotate: [0, 90, 180, 270, 360] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 border-2 border-brand-primary/20 rounded-xl" 
      />
      <div className="relative z-10 w-full h-full bg-brand-primary rounded-xl flex items-center justify-center shadow-[0_0_30px_rgba(212,175,55,0.3)] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent opacity-50" />
        <svg viewBox="0 0 24 24" fill="none" className="w-2/3 h-2/3 text-black" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 4V20L12 12L20 20V4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M12 4V12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
    </div>
  );
}

function Login({ onLogin }: { onLogin: () => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    try {
      const isValid = await api.verifyToken(password);
      if (isValid) {
        localStorage.setItem('nio_auth', 'true');
        localStorage.setItem('nio_relay_token', password);
        onLogin();
      } else {
        setError(true);
        setTimeout(() => setError(false), 2000);
      }
    } catch (err) {
      console.error('Verification failed', err);
      setError(true);
      setTimeout(() => setError(false), 2000);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="h-screen w-screen flex items-center justify-center bg-[#050505] relative overflow-hidden">
      <BackgroundAnimation />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-16 w-full max-w-md border-white/10 relative z-10 text-center"
      >
        <Logo className="w-24 h-24 mx-auto mb-10" />
        <h1 className="text-4xl font-serif font-light luxury-text-gradient mb-4">Relay Access</h1>
        <p className="text-white/40 text-sm mb-10 font-light tracking-wide">Enter shared credentials to initialize session.</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative group">
            <input 
              type="password" 
              className={cn(
                "w-full p-5 bg-white/[0.03] border rounded-2xl text-center text-sm tracking-[0.5em] focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all",
                error ? "border-rose-500/50 ring-2 ring-rose-500/20" : "border-white/10"
              )}
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoFocus
            />
          </div>
          <button 
            type="submit"
            disabled={isVerifying}
            className={cn(
              "w-full py-5 bg-brand-primary text-black rounded-2xl font-black text-[10px] uppercase tracking-[0.4em] hover:bg-brand-primary/90 transition-all shadow-2xl shadow-brand-primary/20",
              isVerifying && "opacity-50 cursor-not-allowed"
            )}
          >
            {isVerifying ? 'Verifying...' : 'Initialize'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(localStorage.getItem('nio_auth') === 'true');
  const [showHero, setShowHero] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'accounts' | 'metrics' | 'audit' | 'insights' | 'settings' | 'library'>('overview');
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([]);
  const [readyAssets, setReadyAssets] = useState<ReadyAsset[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [ingestionStatus, setIngestionStatus] = useState<{ status: string; lastRun: string | null; error: string | null }>({
    status: 'idle',
    lastRun: null,
    error: null
  });
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [systemStatus, setSystemStatus] = useState<{ youtube: boolean; meta: boolean; gemini: boolean; meta_expired: boolean } | null>(null);

  useEffect(() => {
    const init = async () => {
      if (isAuthenticated) {
        const token = localStorage.getItem('nio_relay_token');
        if (!token) {
          setIsAuthenticated(false);
          localStorage.removeItem('nio_auth');
          return;
        }
        
        const isValid = await api.verifyToken(token);
        if (!isValid) {
          setIsAuthenticated(false);
          localStorage.removeItem('nio_auth');
          localStorage.removeItem('nio_relay_token');
          return;
        }

        fetchData();
        fetchIngestionStatus();
        fetchSystemStatus();
        const interval = setInterval(() => {
          fetchIngestionStatus();
          fetchSystemStatus();
        }, 10000); // Poll every 10s
        return () => clearInterval(interval);
      }
    };
    init();
  }, [isAuthenticated]);

  const fetchSystemStatus = async () => {
    try {
      const status = await api.getSystemStatus();
      setSystemStatus(status);
    } catch (error) {
      console.error('Failed to fetch system status', error);
    }
  };

  const fetchIngestionStatus = async () => {
    try {
      const status = await api.getIngestionStatus();
      setIngestionStatus(prev => {
        if (status.status === 'success' && prev.status === 'running') {
          setToast({ message: 'Data ingestion completed successfully', type: 'success' });
          setTimeout(() => setToast(null), 5000);
          fetchData(); 
        } else if (status.status === 'error' && prev.status === 'running') {
          setToast({ message: `Ingestion failed: ${status.error}`, type: 'error' });
          setTimeout(() => setToast(null), 5000);
        }
        return status;
      });
    } catch (error) {
      console.error('Failed to fetch ingestion status', error);
    }
  };

  const handleTriggerIngestion = async () => {
    try {
      await api.triggerIngestion();
      setIngestionStatus(prev => ({ ...prev, status: 'running' }));
      setToast({ message: 'Data ingestion triggered', type: 'success' });
      setTimeout(() => setToast(null), 3000);
    } catch (error: any) {
      setToast({ message: error.message || 'Failed to trigger ingestion', type: 'error' });
      setTimeout(() => setToast(null), 5000);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [accs, logs, ins, sets, alrts, posts, assets] = await Promise.all([
        api.getAccounts(),
        api.getAuditLogs(),
        api.getInsights(),
        api.getSettings(),
        api.getAlerts(),
        api.getScheduledPosts(),
        api.getReadyAssets()
      ]);
      setAccounts(accs);
      setAuditLogs(logs);
      setInsights(ins);
      setSettings(sets);
      setAlerts(alrts);
      setScheduledPosts(posts);
      setReadyAssets(assets);
    } catch (error: any) {
      console.error('Failed to fetch data', error);
      if (error.message === 'Unauthorized') {
        localStorage.removeItem('nio_auth');
        setIsAuthenticated(false);
      }
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview': return <Overview accounts={accounts} auditLogs={auditLogs} insights={insights} settings={settings} alerts={alerts} scheduledPosts={scheduledPosts} readyAssets={readyAssets} onUpdate={fetchData} onNavigate={setActiveTab} />;
      case 'accounts': return <AccountRegistry accounts={accounts} onUpdate={fetchData} />;
      case 'metrics': return <MetricsView accounts={accounts} />;
      case 'audit': return <AuditLogInterface accounts={accounts} auditLogs={auditLogs} onUpdate={fetchData} />;
      case 'insights': return <InsightsFeed insights={insights} accounts={accounts} onUpdate={fetchData} />;
      case 'settings': return <SettingsPanel settings={settings} onUpdate={fetchData} />;
      case 'library': return <AssetLibrary readyAssets={readyAssets} accounts={accounts} onUpdate={fetchData} />;
      default: return <Overview accounts={accounts} auditLogs={auditLogs} insights={insights} settings={settings} alerts={alerts} scheduledPosts={scheduledPosts} readyAssets={readyAssets} onUpdate={fetchData} onNavigate={setActiveTab} />;
    }
  };

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="relative h-screen overflow-hidden bg-[#050505] text-white/90 font-sans">
      <BackgroundAnimation />

      <AnimatePresence mode="wait">
        {showHero ? (
          <Hero onEnter={() => setShowHero(false)} />
        ) : (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex h-full w-full"
          >
            <aside className="w-72 glass-panel border-r border-white/5 flex flex-col z-20">
              <div className="p-10">
                <div className="flex items-center gap-3">
                  <Logo className="w-10 h-10" />
                  <span className="font-serif text-2xl font-semibold tracking-tighter gold-text-gradient">NIO Relay</span>
                </div>
              </div>

              <nav className="flex-1 px-6 space-y-2">
                <SidebarItem icon={LayoutDashboard} label="Overview" active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} />
                <SidebarItem icon={Users} label="Accounts" active={activeTab === 'accounts'} onClick={() => setActiveTab('accounts')} />
                <SidebarItem icon={BarChart3} label="Metrics" active={activeTab === 'metrics'} onClick={() => setActiveTab('metrics')} />
                <SidebarItem icon={ClipboardCheck} label="Audit Logs" active={activeTab === 'audit'} onClick={() => setActiveTab('audit')} />
                <SidebarItem icon={Library} label="Library" active={activeTab === 'library'} onClick={() => setActiveTab('library')} />
                <SidebarItem icon={Lightbulb} label="Insights" active={activeTab === 'insights'} onClick={() => setActiveTab('insights')} />
                <SidebarItem icon={SettingsIcon} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
              </nav>

              <div className="px-6 py-4 space-y-4">
                <IngestionStatusIndicator status={ingestionStatus} onTrigger={handleTriggerIngestion} />
                <SystemStatusIndicator status={systemStatus} onNavigate={setActiveTab} />
              </div>

              <div className="p-8 border-t border-white/5">
                <div className="flex items-center gap-4 px-4 py-5 glass-card border-white/5 bg-white/[0.02]">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-primary via-amber-500 to-amber-900 flex items-center justify-center text-xs font-black text-black shadow-2xl">
                    AD
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white/90 truncate">Admin</p>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20">NIO Ops</p>
                  </div>
                </div>
              </div>
            </aside>

            <main className="flex-1 overflow-y-auto relative z-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                  className="p-12 max-w-7xl mx-auto"
                >
                  {renderContent()}
                </motion.div>
              </AnimatePresence>
            </main>

            <AnimatePresence>
              {toast && (
                <motion.div
                  initial={{ opacity: 0, y: 50, x: '-50%' }}
                  animate={{ opacity: 1, y: 0, x: '-50%' }}
                  exit={{ opacity: 0, y: 50, x: '-50%' }}
                  className={cn(
                    "fixed bottom-8 left-1/2 z-[100] px-6 py-3 rounded-xl border shadow-2xl flex items-center gap-3",
                    toast.type === 'success' ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400" : "bg-red-500/20 border-red-500/30 text-red-400"
                  )}
                >
                  {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                  <span className="text-sm font-medium">{toast.message}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function BackgroundAnimation() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <div className="absolute inset-0 opacity-[0.02] mix-blend-overlay pointer-events-none" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} />
      <div className="absolute inset-0 opacity-[0.01] pointer-events-none" style={{ backgroundImage: 'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)', backgroundSize: '100px 100px' }} />
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-brand-primary/5 blur-[100px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-500/5 blur-[100px] rounded-full" />
    </div>
  );
}

function Hero({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="relative h-full w-full flex flex-col items-center justify-center z-50 p-6 pointer-events-auto">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="text-center space-y-12 max-w-4xl relative z-50"
      >
        <div className="space-y-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="flex justify-center mb-8"
          >
            <Logo className="w-32 h-32" />
          </motion.div>
          
          <h1 className="text-8xl md:text-9xl font-serif font-extralight tracking-tighter leading-none">
            <span className="luxury-text-gradient block">NIO</span>
            <span className="gold-text-gradient italic block -mt-4">Intelligence Relay</span>
          </h1>
          
          <p className="text-xl md:text-2xl font-serif italic text-white/40 max-w-2xl mx-auto leading-relaxed">
            The definitive command center for high-fidelity brand management and strategic virality.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 1 }}
          className="flex flex-col items-center gap-8"
        >
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onEnter();
            }}
            className="group relative px-16 py-6 bg-white text-black rounded-full font-black text-xs uppercase tracking-[0.4em] overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-[0_20px_50px_rgba(255,255,255,0.1)] cursor-pointer z-[60]"
          >
            <span className="relative z-10">Enter Dashboard</span>
            <div className="absolute inset-0 bg-brand-primary translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}

function SidebarItem({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-300 group relative overflow-hidden",
        active 
          ? "text-brand-primary bg-white/[0.03] shadow-inner" 
          : "text-white/40 hover:text-white hover:bg-white/[0.02]"
      )}
    >
      {active && (
        <>
          <motion.div 
            layoutId="sidebar-active"
            className="absolute left-0 w-1 h-6 bg-brand-primary rounded-r-full"
          />
          <motion.div 
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-brand-primary/5 to-transparent pointer-events-none"
          />
        </>
      )}
      <Icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", active ? "text-brand-primary" : "text-white/20 group-hover:text-white/60")} />
      <span className="tracking-wide">{label}</span>
    </button>
  );
}

function Overview({ accounts, auditLogs, insights, settings, alerts, scheduledPosts, readyAssets, onUpdate, onNavigate }: { 
  accounts: Account[], 
  auditLogs: AuditLog[], 
  insights: Insight[], 
  settings: Settings | null,
  alerts: Alert[],
  scheduledPosts: ScheduledPost[],
  readyAssets: ReadyAsset[],
  onUpdate: () => void,
  onNavigate: (tab: any) => void
}) {
  const [hoveredAsset, setHoveredAsset] = useState<ReadyAsset | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const platformData = Array.isArray(accounts) ? Array.from(new Set(accounts.map(a => a.platform))).map(p => ({
    name: p,
    value: accounts.filter(a => a.platform === p).length
  })) : [];

  const COLORS = ['#D4AF37', '#10B981', '#3B82F6', '#F43F5E'];

  const handleResolveAlert = async (id: number) => {
    await api.resolveAlert(id);
    onUpdate();
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  return (
    <div className="space-y-16">
      <AnimatePresence>
        {hoveredAsset && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            style={{ 
              position: 'fixed', 
              left: mousePos.x + 20, 
              top: mousePos.y - 200, 
              zIndex: 100,
              pointerEvents: 'none'
            }}
            className="w-64 aspect-[3/4] glass-card overflow-hidden border-white/20 shadow-[0_32px_64px_rgba(0,0,0,0.8)]"
          >
            <img 
              src={hoveredAsset.thumbnail_url || hoveredAsset.url} 
              alt={hoveredAsset.title} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
              <p className="text-xs font-bold text-white">{hoveredAsset.title}</p>
              <p className="text-[10px] text-white/60 uppercase tracking-widest">{hoveredAsset.type}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="relative py-16 overflow-hidden">
        <motion.div 
          animate={{ y: ['-100%', '200%'] }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 bg-gradient-to-b from-transparent via-brand-primary/[0.03] to-transparent pointer-events-none"
        />
        <div className="max-w-5xl relative z-10">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-4 mb-8"
          >
            <span className="w-16 h-[1px] bg-brand-primary/50" />
            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-brand-primary/80">Ecosystem Intelligence</span>
          </motion.div>
          
          <h1 className="text-9xl font-serif font-extralight leading-[0.85] tracking-tighter mb-10 luxury-text-gradient">
            Command your <br />
            <span className="italic font-medium gold-text-gradient">Digital Presence.</span>
          </h1>
          
          <p className="text-2xl text-white/30 font-light max-w-2xl leading-relaxed font-serif italic">
            A high-fidelity control center for your social media infrastructure. 
            Monitor health, audit quality, and ingest real-time metrics with precision.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-8">
          <StatCard 
            label="Managed Infrastructure" 
            value={accounts.length} 
            subValue={`${accounts.filter(a => a.status_tag === 'active').length} Active Nodes`}
            icon={Users}
            color="blue"
          />
          <StatCard 
            label="System Anomalies" 
            value={alerts.length} 
            subValue="Requires immediate intervention"
            icon={AlertCircle}
            color="rose"
            trend={alerts.length > 0 ? 'down' : 'up'}
          />
          <StatCard 
            label="Quality Inspections" 
            value={auditLogs.length} 
            subValue="Completed in last cycle"
            icon={ClipboardCheck}
            color="emerald"
          />
        </div>
        <div className="glass-card p-6 border-white/5 flex flex-col items-center justify-center">
          <h4 className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-4">Platform Distribution</h4>
          <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={platformData}
                  cx="50%"
                  cy="50%"
                  innerRadius={30}
                  outerRadius={45}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {platformData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#050505', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '10px' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="glass-card p-10 border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-serif font-medium flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-rose-500" />
              Critical Interventions
            </h3>
          </div>
          <div className="space-y-6">
            {alerts.length === 0 ? (
              <div className="py-12 text-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-500/20 mx-auto mb-4" />
                <p className="text-white/30 font-serif italic">All systems operating within nominal parameters.</p>
              </div>
            ) : (
              alerts.map(a => (
                <div key={a.id} className="group flex items-center justify-between p-6 bg-white/[0.02] rounded-[24px] border border-white/5 hover:bg-white/[0.04] transition-all">
                  <div className="flex items-center gap-5">
                    <PlatformIcon platform={a.platform || ''} className="w-12 h-12 p-3 bg-white/5 rounded-2xl shadow-sm" />
                    <div>
                      <p className="text-lg font-bold text-white">@{a.handle}</p>
                      <p className={cn("text-xs font-medium", a.severity === 'high' ? "text-rose-400" : "text-amber-400")}>{a.message}</p>
                    </div>
                  </div>
                  <button onClick={() => handleResolveAlert(a.id)} className="px-6 py-2 bg-white/5 text-white/40 text-[10px] font-black uppercase tracking-widest rounded-full border border-white/10 hover:bg-emerald-500 hover:text-white transition-all">Resolve</button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass-card p-10 border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-serif font-medium flex items-center gap-3">
              <Clock className="w-6 h-6 text-brand-primary" />
              Deployment Pipeline
            </h3>
          </div>
          <div className="space-y-6">
            {scheduledPosts.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-white/30 font-serif italic">No posts scheduled for the next cycle.</p>
              </div>
            ) : (
              scheduledPosts.map(p => (
                <div key={p.id} className="p-6 bg-white/[0.02] rounded-[24px] border border-white/5 flex flex-col gap-6 group hover:bg-white/[0.04] transition-all">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-5">
                      <PlatformIcon platform={p.platform} className="w-6 h-6 text-brand-primary" />
                      <div>
                        <p className="text-lg font-bold text-white">@{p.handle}</p>
                        <p className="text-xs text-white/40 font-medium">Scheduled: {format(new Date(p.scheduled_time), 'MMM d, HH:mm')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={cn("status-badge", p.status === 'scheduled' ? "status-on-target" : "bg-white/5 text-white/20 border-white/10")}>{p.status}</span>
                      <button 
                        onClick={async () => {
                          await api.deleteScheduledPost(p.id);
                          onUpdate();
                        }}
                        className="p-2 text-white/20 hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex gap-6">
                    {p.thumbnail_url && (
                      <div className="w-24 h-24 rounded-xl overflow-hidden border border-white/10 flex-shrink-0">
                        <img src={p.thumbnail_url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-2">{p.content_type} Content</p>
                      {p.asset_title && <p className="text-sm font-bold text-white/80 mb-1 truncate">{p.asset_title}</p>}
                      {p.caption && <p className="text-xs text-white/40 line-clamp-3 italic font-serif">"{p.caption}"</p>}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function AccountRegistry({ accounts, onUpdate }: { accounts: Account[], onUpdate: () => void }) {
  const [showAdd, setShowAdd] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [newAccount, setNewAccount] = useState<Partial<Account>>({
    platform: 'Instagram',
    priority_level: 'medium',
    cadence_target_per_week: 1,
    status_tag: 'active'
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createAccount(newAccount);
    setShowAdd(false);
    onUpdate();
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAccount) {
      await api.updateAccount(editingAccount.id, editingAccount);
      setEditingAccount(null);
      onUpdate();
    }
  };

  const handleExport = () => {
    api.exportAccounts();
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await api.importAccounts(file);
      onUpdate();
    }
  };

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <header>
          <h1 className="text-6xl font-serif font-light luxury-text-gradient mb-2">Account Registry</h1>
          <p className="text-white/40 font-light tracking-wide">Manage your social media infrastructure.</p>
        </header>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-3 px-6 py-4 bg-white/5 text-white/60 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-white/10 transition-all cursor-pointer border border-white/5">
            <Upload className="w-4 h-4" /> Import CSV
            <input type="file" accept=".csv" className="hidden" onChange={handleImport} />
          </label>
          <button onClick={handleExport} className="flex items-center gap-3 px-6 py-4 bg-white/5 text-white/60 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-white/10 transition-all border border-white/5">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button onClick={() => setShowAdd(true)} className="flex items-center gap-3 px-8 py-4 bg-brand-primary text-black rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-brand-primary/90 transition-all shadow-2xl shadow-brand-primary/20">
            <Plus className="w-4 h-4" /> Add Node
          </button>
        </div>
      </div>

      <div className="glass-card overflow-hidden border-white/5">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/[0.02] border-b border-white/5">
              <th className="px-8 py-6 text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Entity</th>
              <th className="px-8 py-6 text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Governance</th>
              <th className="px-8 py-6 text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Priority</th>
              <th className="px-8 py-6 text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Status</th>
              <th className="px-8 py-6 text-[10px] font-black text-white/30 uppercase tracking-[0.3em]"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {Array.isArray(accounts) && accounts.map(a => (
              <tr key={a.id} className="hover:bg-white/[0.02] transition-colors group">
                <td className="px-8 py-8">
                  <div className="flex items-center gap-5">
                    <PlatformIcon platform={a.platform} className="w-12 h-12 p-3 bg-white/5 rounded-2xl border border-white/10" />
                    <div>
                      <p className="text-lg font-bold text-white">@{a.handle}</p>
                      <a href={a.profile_url} target="_blank" rel="noopener noreferrer" className="text-[10px] font-black text-brand-primary uppercase tracking-widest hover:underline flex items-center gap-2 mt-1">
                        Live Profile <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-8">
                  <p className="font-serif italic text-white/80 text-lg">{a.pod_owner}</p>
                </td>
                <td className="px-8 py-8">
                  <span className={cn("status-badge", a.priority_level === 'high' ? "bg-rose-500/10 text-rose-400 border-rose-500/20" : "bg-white/5 text-white/40 border-white/10")}>{a.priority_level}</span>
                </td>
                <td className="px-8 py-8">
                  <span className={cn("status-badge", a.status_tag === 'active' ? "status-on-target" : "bg-white/5 text-white/20 border-white/10")}>{a.status_tag}</span>
                </td>
                <td className="px-8 py-8 text-right">
                  <button onClick={() => setEditingAccount(a)} className="p-3 bg-white/5 rounded-xl text-white/20 hover:text-white transition-all">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center z-50 p-6">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card p-12 w-full max-w-2xl border-white/10">
            <h2 className="text-4xl font-serif font-light luxury-text-gradient mb-10">Register New Entity</h2>
            <form onSubmit={handleAdd} className="space-y-8">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Platform</label>
                  <select className="glass-input w-full p-4" value={newAccount.platform} onChange={e => setNewAccount({...newAccount, platform: e.target.value})}>
                    <option>Instagram</option><option>X</option><option>YouTube</option><option>Facebook</option><option>TikTok</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Handle</label>
                  <input type="text" className="glass-input w-full p-4" placeholder="@username" required value={newAccount.handle || ''} onChange={e => setNewAccount({...newAccount, handle: e.target.value})} />
                </div>
              </div>
              <div className="flex gap-6 mt-12">
                <button type="button" onClick={() => setShowAdd(false)} className="flex-1 py-4 text-white/40 font-black text-[10px] uppercase tracking-widest">Discard</button>
                <button type="submit" className="flex-1 py-4 bg-brand-primary text-black font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl">Commit Registration</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function MetricsView({ accounts }: { accounts: Account[] }) {
  const [selectedAccount, setSelectedAccount] = useState<number | null>(accounts[0]?.id || null);
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [realtimeMetrics, setRealtimeMetrics] = useState<any>(null);
  const [isLoadingRealtime, setIsLoadingRealtime] = useState(false);

  const fetchRealtime = async (id: number) => {
    setIsLoadingRealtime(true);
    try {
      const data = await api.getRealtimeMetrics(id);
      setRealtimeMetrics(data);
    } catch (error) {
      console.error('Failed to fetch realtime metrics', error);
    } finally {
      setIsLoadingRealtime(false);
    }
  };

  useEffect(() => {
    if (selectedAccount) {
      api.getMetrics(selectedAccount).then(setMetrics);
      fetchRealtime(selectedAccount);
    }
  }, [selectedAccount]);

  const chartData = metrics.map(m => ({
    date: format(new Date(m.date), 'MMM dd'),
    reach: m.reach,
    likes: m.likes,
    comments: m.comments,
    engagement: m.saves + m.shares,
    totalFollowers: m.total_followers
  })).reverse();

  return (
    <div className="space-y-16">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-6xl font-serif font-light luxury-text-gradient mb-2">Metrics Ingest</h1>
          <p className="text-white/40 text-xs uppercase tracking-[0.3em] font-black">Performance Intelligence</p>
        </div>
        <div className="flex items-center gap-6">
          <button 
            onClick={() => selectedAccount && fetchRealtime(selectedAccount)}
            disabled={isLoadingRealtime}
            className={cn(
              "p-4 rounded-2xl bg-white/5 border border-white/10 text-white/60 hover:text-white transition-all",
              isLoadingRealtime && "animate-pulse"
            )}
          >
            <RefreshCw className={cn("w-5 h-5", isLoadingRealtime && "animate-spin")} />
          </button>
          <select className="glass-input p-4 min-w-[240px]" value={selectedAccount || ''} onChange={e => setSelectedAccount(Number(e.target.value))}>
            {Array.isArray(accounts) && accounts.map(a => <option key={a.id} value={a.id}>@{a.handle} ({a.platform})</option>)}
          </select>
        </div>
      </header>

      {realtimeMetrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <RealtimeCard 
            label="Live Followers" 
            value={realtimeMetrics.total_followers?.toLocaleString()} 
            delta={realtimeMetrics.follower_delta}
            icon={<Users className="w-5 h-5" />}
          />
          <RealtimeCard 
            label="Live Reach" 
            value={realtimeMetrics.reach?.toLocaleString()} 
            icon={<Zap className="w-5 h-5" />}
          />
          <RealtimeCard 
            label="Live Engagement" 
            value={realtimeMetrics.engagement?.toLocaleString()} 
            icon={<Activity className="w-5 h-5" />}
          />
          <RealtimeCard 
            label="7D Velocity" 
            value={realtimeMetrics.likes_7d ? `+${realtimeMetrics.likes_7d.toLocaleString()}` : 'N/A'} 
            icon={<TrendingUp className="w-5 h-5" />}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="glass-card p-10 border-white/5 lg:col-span-2">
          <h3 className="text-2xl font-serif font-medium mb-10">Total Followers Growth</h3>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.2)" fontSize={10} />
                <YAxis stroke="rgba(255,255,255,0.2)" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(5, 5, 5, 0.9)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '16px' }} />
                <Line type="monotone" dataKey="totalFollowers" stroke="#10B981" strokeWidth={4} dot={{ fill: '#10B981' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-10 border-white/5">
          <h3 className="text-2xl font-serif font-medium mb-10">Reach Over Time</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorReach" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.2)" fontSize={10} />
                <YAxis stroke="rgba(255,255,255,0.2)" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(5, 5, 5, 0.9)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '16px' }} />
                <Area type="monotone" dataKey="reach" stroke="#3B82F6" fillOpacity={1} fill="url(#colorReach)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-10 border-white/5">
          <h3 className="text-2xl font-serif font-medium mb-10">Likes & Comments</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.2)" fontSize={10} />
                <YAxis stroke="rgba(255,255,255,0.2)" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(5, 5, 5, 0.9)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '16px' }} />
                <Bar dataKey="likes" fill="#F43F5E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="comments" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function RealtimeCard({ label, value, delta, icon }: { label: string, value: string, delta?: number, icon: React.ReactNode }) {
  return (
    <div className="glass-card p-8 border-white/5 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-6 text-white/5 group-hover:text-brand-primary/20 transition-colors">
        {icon}
      </div>
      <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-4">{label}</p>
      <div className="flex items-baseline gap-4">
        <h4 className="text-3xl font-serif font-light text-white">{value}</h4>
        {delta !== undefined && delta !== 0 && (
          <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full", delta > 0 ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400")}>
            {delta > 0 ? '+' : ''}{delta}
          </span>
        )}
      </div>
      <div className="mt-6 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">Live Stream Active</span>
      </div>
    </div>
  );
}

function AuditLogInterface({ accounts, auditLogs, onUpdate }: { accounts: Account[], auditLogs: AuditLog[], onUpdate: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Partial<AuditLog>>({
    account_id: accounts[0]?.id,
    reviewer: 'Admin',
    thumbnail_ok: true,
    captions_ok: true,
    cta_ok: true,
    cadence_ok: true,
    notes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.addAuditLog(formData);
    setShowForm(false);
    onUpdate();
  };

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <h1 className="text-6xl font-serif font-light luxury-text-gradient mb-2">Audit Logs</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-3 px-8 py-4 bg-brand-primary text-black rounded-2xl font-black text-[10px] uppercase tracking-[0.2em]">
          <Plus className="w-4 h-4" /> New Inspection
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
        {auditLogs.map(log => (
          <div key={log.id} className="glass-card p-10 border-white/5">
            <div className="flex items-start justify-between mb-10">
              <div className="flex items-center gap-6">
                <PlatformIcon platform={log.platform || ''} className="w-16 h-16 p-4 bg-white/5 rounded-[24px]" />
                <div>
                  <h3 className="text-2xl font-serif font-medium text-white">@{log.handle}</h3>
                  <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">{log.platform}</p>
                </div>
              </div>
              <span className="px-4 py-1.5 bg-white/5 text-white/60 text-[10px] font-black uppercase tracking-widest rounded-full">{log.reviewer}</span>
            </div>
            <div className="grid grid-cols-4 gap-4 mb-10">
              <AuditBadge label="Thumb" ok={log.thumbnail_ok} />
              <AuditBadge label="Hook" ok={log.captions_ok} />
              <AuditBadge label="CTA" ok={log.cta_ok} />
              <AuditBadge label="Flow" ok={log.cadence_ok} />
            </div>
            {log.notes && <p className="text-sm text-white/60 font-serif italic">"{log.notes}"</p>}
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center z-50 p-6">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card p-12 w-full max-w-2xl border-white/10">
            <h2 className="text-4xl font-serif font-light luxury-text-gradient mb-10">Account Inspection</h2>
            <form onSubmit={handleSubmit} className="space-y-10">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Account</label>
                <select className="glass-input w-full p-4" value={formData.account_id} onChange={e => setFormData({...formData, account_id: Number(e.target.value)})}>
                  {Array.isArray(accounts) && accounts.map(a => <option key={a.id} value={a.id}>@{a.handle}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-8">
                <Toggle label="Thumbnail Quality" value={formData.thumbnail_ok!} onChange={v => setFormData({...formData, thumbnail_ok: v})} />
                <Toggle label="Captions & Hooks" value={formData.captions_ok!} onChange={v => setFormData({...formData, captions_ok: v})} />
                <Toggle label="CTA Presence" value={formData.cta_ok!} onChange={v => setFormData({...formData, cta_ok: v})} />
                <Toggle label="Posting Cadence" value={formData.cadence_ok!} onChange={v => setFormData({...formData, cadence_ok: v})} />
              </div>
              <textarea className="glass-input w-full h-32 p-4" placeholder="Notes..." value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
              <div className="flex gap-6 pt-6">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-4 text-white/40 font-black text-[10px] uppercase tracking-widest">Discard</button>
                <button type="submit" className="flex-1 py-4 bg-brand-primary text-black font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl">Commit Audit</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function AuditBadge({ label, ok }: { label: string, ok: boolean }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-2 p-4 rounded-[24px] border", ok ? "bg-emerald-500/[0.02] text-emerald-400 border-emerald-500/10" : "bg-rose-500/[0.02] text-rose-400 border-rose-500/10")}>
      {ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
      <span className="text-[9px] font-black uppercase tracking-[0.2em]">{label}</span>
    </div>
  );
}

function Toggle({ label, value, onChange }: { label: string, value: boolean, onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm font-serif italic text-white/60">{label}</span>
      <button type="button" onClick={() => onChange(!value)} className={cn("w-12 h-6 rounded-full transition-all relative border", value ? "bg-brand-primary border-brand-primary" : "bg-white/5 border-white/10")}>
        <div className={cn("absolute top-1 w-3.5 h-3.5 rounded-full transition-all", value ? "right-1 bg-black" : "left-1 bg-white/20")} />
      </button>
    </div>
  );
}

function InsightsFeed({ insights, accounts, onUpdate }: { insights: Insight[], accounts: Account[], onUpdate: () => void }) {
  const [newInsight, setNewInsight] = useState('');
  const [selectedTags, setSelectedTags] = useState<number[]>([]);

  const handlePost = async () => {
    if (!newInsight.trim()) return;
    await api.addInsight({ content: newInsight, tags: selectedTags });
    setNewInsight('');
    setSelectedTags([]);
    onUpdate();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-16">
      <header>
        <h1 className="text-6xl font-serif font-light luxury-text-gradient mb-4">Strategic Intelligence</h1>
        <p className="text-white/40 font-light tracking-wide">Virality notes and engagement strategies.</p>
      </header>

      <div className="glass-card p-10 space-y-8 border-white/5">
        <textarea className="glass-input w-full h-48 p-8 text-lg" placeholder="Share a strategic observation..." value={newInsight} onChange={e => setNewInsight(e.target.value)} />
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-3">
            {accounts.slice(0, 5).map(a => (
              <button key={a.id} onClick={() => setSelectedTags(prev => prev.includes(a.id) ? prev.filter(id => id !== a.id) : [...prev, a.id])} className={cn("text-[10px] px-4 py-2 rounded-full border transition-all font-black uppercase tracking-widest", selectedTags.includes(a.id) ? "bg-brand-primary text-black border-brand-primary" : "bg-white/5 text-white/40 border-white/10")}>@{a.handle}</button>
            ))}
          </div>
          <button onClick={handlePost} className="flex items-center gap-3 px-10 py-4 bg-brand-primary text-black rounded-2xl font-black text-[10px] uppercase tracking-[0.2em]">
            <Send className="w-4 h-4" /> Deploy Insight
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {insights.map(i => (
          <div key={i.id} className="glass-card p-10 border-white/5">
            <div className="flex items-center gap-5 mb-8">
              <Lightbulb className="w-7 h-7 text-brand-primary" />
              <div>
                <p className="text-lg font-serif font-medium text-white">Strategic Note</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-white/20">{formatDistanceToNow(new Date(i.created_at))} ago</p>
              </div>
            </div>
            <p className="text-xl font-serif italic text-white/70 leading-relaxed">"{i.content}"</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingsPanel({ settings, onUpdate }: { settings: Settings | null, onUpdate: () => void }) {
  if (!settings) return null;

  const handleUpdate = async (key: string, value: any) => {
    await api.updateSettings(key, value);
    onUpdate();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-16">
      <header>
        <h1 className="text-6xl font-serif font-light luxury-text-gradient mb-4">System Configuration</h1>
        <p className="text-white/40 font-light tracking-wide">Configure alert protocols and operational thresholds.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <section className="glass-card p-10 border-white/5 space-y-10">
          <h3 className="text-2xl font-serif font-medium">API Credentials</h3>
          <div className="space-y-8">
            <SettingsInput label="Gemini API Key" type="password" value={settings.api_keys?.gemini || ''} onChange={v => handleUpdate('api_keys', { ...settings.api_keys, gemini: v })} />
            <SettingsInput label="YouTube API Key" type="password" value={settings.api_keys?.youtube || ''} onChange={v => handleUpdate('api_keys', { ...settings.api_keys, youtube: v })} />
            <SettingsInput label="Meta Access Token" type="password" value={settings.api_keys?.meta || ''} onChange={v => handleUpdate('api_keys', { ...settings.api_keys, meta: v })} />
          </div>
        </section>
      </div>
    </div>
  );
}

function SettingsInput({ label, value, onChange, type = 'text' }: { label: string, value: string | number, onChange: (v: string) => void, type?: string }) {
  return (
    <div className="space-y-2">
      <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">{label}</label>
      <input type={type} className="glass-input w-full p-4" value={value} onChange={e => onChange(e.target.value)} />
    </div>
  );
}

function PlatformIcon({ platform, className }: { platform: string, className?: string }) {
  switch (platform.toLowerCase()) {
    case 'instagram': return <Instagram className={cn("text-white/60", className)} />;
    case 'twitter': return <Twitter className={cn("text-white/60", className)} />;
    case 'youtube': return <Youtube className={cn("text-white/60", className)} />;
    case 'facebook': return <Facebook className={cn("text-white/60", className)} />;
    default: return <MessageSquare className={cn("text-white/60", className)} />;
  }
}

function StatCard({ label, value, subValue, icon: Icon, color, trend }: { label: string, value: number | string, subValue: string, icon: any, color: 'blue' | 'rose' | 'emerald', trend?: 'up' | 'down' }) {
  return (
    <div className="glass-card p-10 border-white/5 relative overflow-hidden group">
      <div className="flex items-start justify-between mb-10">
        <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl", color === 'rose' ? "bg-rose-500/10 text-rose-400" : color === 'emerald' ? "bg-emerald-500/10 text-emerald-400" : "bg-brand-primary/10 text-brand-primary")}>
          <Icon className="w-7 h-7" />
        </div>
      </div>
      <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20 mb-3">{label}</p>
      <h4 className="text-6xl font-serif font-light luxury-text-gradient">{value}</h4>
      <p className="text-sm text-white/30 mt-6 font-serif italic">{subValue}</p>
    </div>
  );
}

function AssetCard({ asset, onSchedule }: { asset: ReadyAsset, onSchedule?: (asset: ReadyAsset) => void, key?: any }) {
  return (
    <div className="glass-card group overflow-hidden border-white/5 hover:border-brand-primary/30 transition-all">
      <div className="aspect-[16/9] relative overflow-hidden">
        <img 
          src={asset.thumbnail_url || asset.url} 
          alt={asset.title} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-3 right-3 flex gap-2">
          <span className="px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[8px] font-black uppercase tracking-widest border border-white/10">
            {asset.type}
          </span>
        </div>
        
        {onSchedule && (
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <button 
              onClick={() => onSchedule(asset)}
              className="px-6 py-3 bg-brand-primary text-black rounded-full font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-transform"
            >
              <Clock className="w-4 h-4" /> Schedule Post
            </button>
          </div>
        )}
      </div>
      <div className="p-4">
        <p className="text-sm font-bold text-white truncate">{asset.title}</p>
        <p className="text-[10px] text-white/20 uppercase tracking-widest mt-1">ID: {asset.id}</p>
      </div>
    </div>
  );
}

function AssetLibrary({ readyAssets, accounts, onUpdate }: { readyAssets: ReadyAsset[], accounts: Account[], onUpdate: () => void }) {
  const [externalAssets, setExternalAssets] = useState<ReadyAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [schedulingAsset, setSchedulingAsset] = useState<ReadyAsset | null>(null);
  const [scheduleData, setScheduleData] = useState({
    account_id: accounts[0]?.id || 0,
    date: format(new Date(), 'yyyy-MM-dd'),
    time: '12:00',
    caption: ''
  });

  useEffect(() => {
    fetchExternal();
  }, []);

  const fetchExternal = async () => {
    try {
      const assets = await api.getExternalAssets();
      setExternalAssets(assets);
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLoading(true);
      try {
        await api.uploadReadyAssets(file);
        onUpdate();
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedulingAsset) return;

    try {
      const scheduled_time = new Date(`${scheduleData.date}T${scheduleData.time}`).toISOString();
      await api.schedulePost({
        account_id: scheduleData.account_id,
        asset_id: schedulingAsset.id,
        scheduled_time,
        content_type: schedulingAsset.type,
        caption: scheduleData.caption,
        status: 'scheduled'
      });
      setSchedulingAsset(null);
      onUpdate();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <header>
          <h1 className="text-6xl font-serif font-light luxury-text-gradient mb-2">Creative Assets</h1>
          <p className="text-white/40 font-light tracking-wide">Manage and deploy your high-fidelity content.</p>
        </header>
        <label className={cn(
          "flex items-center gap-3 px-8 py-4 bg-brand-primary text-black rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-brand-primary/90 transition-all shadow-2xl shadow-brand-primary/20 cursor-pointer",
          loading && "opacity-50 cursor-not-allowed"
        )}>
          <Upload className="w-4 h-4" /> {loading ? 'Uploading...' : 'Upload Ready Asset'}
          <input type="file" className="hidden" onChange={handleUpload} disabled={loading} />
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <h3 className="text-2xl font-serif font-medium flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-500" />
            Ready for Deployment
          </h3>
          <div className="grid grid-cols-2 gap-6">
            {readyAssets.map(asset => (
              <AssetCard key={asset.id} asset={asset} onSchedule={setSchedulingAsset} />
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <h3 className="text-2xl font-serif font-medium flex items-center gap-3 text-white/40">
            <RefreshCw className="w-6 h-6" />
            External Storage (Mock)
          </h3>
          <div className="grid grid-cols-2 gap-6 opacity-50">
            {externalAssets.map(asset => (
              <AssetCard key={asset.id} asset={asset} />
            ))}
          </div>
        </div>
      </div>

      {schedulingAsset && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center z-50 p-6">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card p-12 w-full max-w-2xl border-white/10">
            <h2 className="text-4xl font-serif font-light luxury-text-gradient mb-10">Schedule Post</h2>
            <div className="flex gap-8 mb-10">
              <div className="w-32 aspect-square rounded-xl overflow-hidden border border-white/10">
                <img src={schedulingAsset.thumbnail_url || schedulingAsset.url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div>
                <h3 className="text-xl font-bold">{schedulingAsset.title}</h3>
                <p className="text-white/40 text-xs uppercase tracking-widest">{schedulingAsset.type}</p>
              </div>
            </div>

            <form onSubmit={handleSchedule} className="space-y-8">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Target Account</label>
                <select 
                  className="glass-input w-full p-4" 
                  value={scheduleData.account_id} 
                  onChange={e => setScheduleData({...scheduleData, account_id: Number(e.target.value)})}
                >
                  {accounts.map(a => <option key={a.id} value={a.id}>@{a.handle} ({a.platform})</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Date</label>
                  <input 
                    type="date" 
                    className="glass-input w-full p-4" 
                    value={scheduleData.date} 
                    onChange={e => setScheduleData({...scheduleData, date: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Time</label>
                  <input 
                    type="time" 
                    className="glass-input w-full p-4" 
                    value={scheduleData.time} 
                    onChange={e => setScheduleData({...scheduleData, time: e.target.value})} 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Caption</label>
                <textarea 
                  className="glass-input w-full h-32 p-4" 
                  placeholder="Write your caption here..." 
                  value={scheduleData.caption} 
                  onChange={e => setScheduleData({...scheduleData, caption: e.target.value})} 
                />
              </div>

              <div className="flex gap-6 mt-12">
                <button type="button" onClick={() => setSchedulingAsset(null)} className="flex-1 py-4 text-white/40 font-black text-[10px] uppercase tracking-widest">Cancel</button>
                <button type="submit" className="flex-1 py-4 bg-brand-primary text-black font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl">Confirm Schedule</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function IngestionStatusIndicator({ status, onTrigger }: { status: { status: string; lastRun: string | null; error: string | null }; onTrigger: () => void }) {
  return (
    <div className="glass-card border-white/5 bg-white/[0.02] p-4 rounded-xl space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Data Ingestion</span>
        <div className={cn("w-2 h-2 rounded-full", status.status === 'running' ? "bg-brand-primary animate-pulse" : status.status === 'success' ? "bg-emerald-500" : "bg-white/20")} />
      </div>
      <button onClick={onTrigger} disabled={status.status === 'running'} className="w-full py-2 rounded-lg text-[10px] font-black uppercase tracking-[0.2em] bg-white/5 text-white/60 hover:bg-white/10">
        <RefreshCw className={cn("w-3 h-3", status.status === 'running' && "animate-spin")} /> Sync Now
      </button>
    </div>
  );
}

