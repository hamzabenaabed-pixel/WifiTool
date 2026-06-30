import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Wifi, Radar, 
  Network, Activity, Settings, Skull,
  Terminal, Fingerprint, Menu, Zap,
  Monitor, Smartphone, Laptop, Tv, Gamepad2,
  Database, Clock,
  Search, X, Power, Play, StopCircle,
  RefreshCw, AlertTriangle, CheckCircle,
  Gauge, Shield, Globe,
  HardDrive, Route, Cable, Signal, WifiIcon,
} from 'lucide-react';
import { cn } from './utils/cn';
import { NetworkDevice, PortScanResult } from './types';
import {
  mockDevices, mockPorts, mockNetworkInfo, 
  mockDnsRecords, mockHistory
} from './data/mockData';

// ===== Types =====
type TabId = 'dashboard' | 'scanner' | 'arpspoof' | 'portscan' | 'info' | 'disconnect' | 'macchanger' | 'history' | 'settings';

interface TabItem {
  id: TabId;
  label: string;
  icon: React.ElementType;
  color: string;
}

const tabs: TabItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Activity, color: '#7c3aed' },
  { id: 'scanner', label: 'Scanner', icon: Radar, color: '#06b6d4' },
  { id: 'arpspoof', label: 'ARP Spoof', icon: Skull, color: '#ef4444' },
  { id: 'portscan', label: 'Port Scan', icon: Terminal, color: '#f59e0b' },
  { id: 'info', label: 'My Info', icon: Network, color: '#10b981' },
  { id: 'disconnect', label: 'Disconnect', icon: Zap, color: '#f97316' },
  { id: 'macchanger', label: 'MAC Addr', icon: Fingerprint, color: '#8b5cf6' },
  { id: 'history', label: 'History', icon: Clock, color: '#6366f1' },
  { id: 'settings', label: 'Settings', icon: Settings, color: '#6b7280' },
];

// ===== Helpers =====
function generateRandomMac(): string {
  const hex = '0123456789ABCDEF';
  return Array.from({ length: 6 }, (_, i) => {
    if (i === 0) return '02'; // locally administered
    return Array.from({ length: 2 }, () => hex[Math.floor(Math.random() * 16)]).join('');
  }).join(':');
}

function getDeviceIcon(type: string) {
  const t = type.toLowerCase();
  if (t.includes('phone') || t.includes('galaxy') || t.includes('iphone')) return Smartphone;
  if (t.includes('laptop') || t.includes('acer') || t.includes('intel')) return Laptop;
  if (t.includes('tv')) return Tv;
  if (t.includes('ps5') || t.includes('console') || t.includes('playstation')) return Gamepad2;
  if (t.includes('router') || t.includes('gateway')) return WifiIcon;
  if (t.includes('pi') || t.includes('server')) return HardDrive;
  return Monitor;
}

// ===== Components =====

function StatusBar() {
  const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  return (
    <div className="flex items-center justify-between px-6 py-2 text-[11px] font-semibold text-white/70 bg-[#0f0f23]">
      <span>{time}</span>
      <div className="flex items-center gap-2">
        <Signal className="w-3.5 h-3.5" />
        <Wifi className="w-3.5 h-3.5" />
        <span className="text-xs">🔋 87%</span>
      </div>
    </div>
  );
}

function BottomNav({ activeTab, onTabChange, isOpen }: {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  isOpen: boolean;
}) {
  const mainTabs = tabs.slice(0, 5);
  return (
    <nav className={cn(
      "fixed bottom-0 left-0 right-0 z-50 transition-all duration-300",
      isOpen ? "translate-y-0" : "translate-y-full"
    )}>
      <div className="bg-[#1a1a2e]/95 backdrop-blur-xl border-t border-white/5">
        <div className="flex items-center justify-around px-2 py-1">
          {mainTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex flex-col items-center gap-0.5 py-2 px-3 rounded-xl transition-all duration-200 relative",
                activeTab === tab.id ? "text-white" : "text-white/40"
              )}
            >
              {activeTab === tab.id && (
                <motion.div
                  layoutId="navIndicator"
                  className="absolute inset-0 rounded-xl bg-white/5"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <tab.icon className={cn("w-5 h-5 relative z-10", activeTab === tab.id && "drop-shadow-glow")} />
              <span className="text-[9px] font-medium relative z-10">{tab.label}</span>
            </button>
          ))}
        </div>
        <div className="h-[env(safe-area-inset-bottom)]" />
      </div>
    </nav>
  );
}

function TopNav({ onMenuToggle, menuOpen }: {
  onMenuToggle: () => void;
  menuOpen: boolean;
}) {
  return (
    <div className="sticky top-0 z-40 bg-[#0f0f23]/90 backdrop-blur-xl border-b border-white/5">
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuToggle}
            className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-white/5 transition-colors"
          >
            {menuOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
          </button>
          <div>
            <h1 className="text-sm font-bold text-white">WiFi Manager</h1>
            <p className="text-[10px] text-white/40">v3.2.1 • Root Access</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/20">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-[10px] font-medium text-green-400">Online</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SideMenu({ isOpen, activeTab, onTabChange, onClose }: {
  isOpen: boolean;
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-50"
          />
          <motion.div
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed left-0 top-0 bottom-0 w-[280px] bg-[#1a1a2e] z-50 border-r border-white/5 overflow-y-auto"
          >
            <div className="p-5 pt-12">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                  <Wifi className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-base">WiFi Manager</h2>
                  <p className="text-[11px] text-white/40">Root Toolkit</p>
                </div>
              </div>
              <div className="space-y-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => { onTabChange(tab.id); onClose(); }}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 text-sm",
                      activeTab === tab.id
                        ? "bg-white/10 text-white"
                        : "text-white/50 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <tab.icon className="w-4.5 h-4.5" style={{ color: tab.color }} />
                    <span>{tab.label}</span>
                    {activeTab === tab.id && (
                      <motion.div layoutId="sideActive" className="ml-auto w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </button>
                ))}
              </div>
              <div className="mt-6 p-4 rounded-2xl bg-gradient-to-br from-violet-500/10 to-purple-500/10 border border-violet-500/20">
                <p className="text-[11px] text-white/40">⚠️ Root access required for advanced features</p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ===== Tab Panels =====

function DashboardTab() {
  const online = mockDevices.filter(d => d.status === 'online').length;
  const total = mockDevices.length;
  return (
    <div className="p-4 space-y-4 pb-24">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-500/10 border border-violet-500/20"
        >
          <Radar className="w-5 h-5 text-violet-400 mb-2" />
          <p className="text-2xl font-bold text-white">{online}/{total}</p>
          <p className="text-[11px] text-white/40">Devices Online</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="p-4 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/10 border border-cyan-500/20"
        >
          <Activity className="w-5 h-5 text-cyan-400 mb-2" />
          <p className="text-2xl font-bold text-white">4</p>
          <p className="text-[11px] text-white/40">Open Ports</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/20"
        >
          <Shield className="w-5 h-5 text-amber-400 mb-2" />
          <p className="text-2xl font-bold text-white">2</p>
          <p className="text-[11px] text-white/40">Active Attacks</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-green-500/10 border border-emerald-500/20"
        >
          <Fingerprint className="w-5 h-5 text-emerald-400 mb-2" />
          <p className="text-2xl font-bold text-white">{mockHistory.length}</p>
          <p className="text-[11px] text-white/40">Total Scans</p>
        </motion.div>
      </div>

      {/* Network Speed */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="p-4 rounded-2xl bg-white/5 border border-white/10"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white">Network Traffic</h3>
          <Gauge className="w-4 h-4 text-white/40" />
        </div>
        <div className="space-y-2">
          <div>
            <div className="flex justify-between text-[11px] text-white/40 mb-1">
              <span>Download</span>
              <span>45.2 Mbps</span>
            </div>
            <div className="h-2 rounded-full bg-white/5 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '65%' }}
                transition={{ duration: 1, delay: 0.5 }}
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-500"
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[11px] text-white/40 mb-1">
              <span>Upload</span>
              <span>12.8 Mbps</span>
            </div>
            <div className="h-2 rounded-full bg-white/5 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '25%' }}
                transition={{ duration: 1, delay: 0.7 }}
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="p-4 rounded-2xl bg-white/5 border border-white/10"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white">Recent Activity</h3>
          <span className="text-[10px] text-white/30">Last 5</span>
        </div>
        <div className="space-y-2">
          {mockHistory.slice(0, 5).map((h, i) => (
            <div key={i} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
              <div className={cn(
                "w-7 h-7 rounded-lg flex items-center justify-center",
                h.status === 'success' ? 'bg-emerald-500/10' : h.status === 'warning' ? 'bg-amber-500/10' : 'bg-red-500/10'
              )}>
                {h.status === 'success' ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> :
                 h.status === 'warning' ? <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> :
                 <X className="w-3.5 h-3.5 text-red-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] text-white/80 truncate">{h.details}</p>
                <p className="text-[10px] text-white/30">{h.timestamp}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function ScannerTab() {
  const [scanning, setScanning] = useState(false);
  const [devices, setDevices] = useState<NetworkDevice[]>([]);
  const [progress, setProgress] = useState(0);

  const handleScan = () => {
    setScanning(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setDevices(mockDevices);
          setScanning(false);
          return 100;
        }
        return p + 5;
      });
    }, 80);
  };

  return (
    <div className="p-4 space-y-4 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/10 border border-cyan-500/20"
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-bold text-white">Network Scanner</h2>
            <p className="text-[11px] text-white/40">Scan 192.168.1.0/24</p>
          </div>
          <Radar className="w-8 h-8 text-cyan-400" />
        </div>
        <button
          onClick={handleScan}
          disabled={scanning}
          className={cn(
            "w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2",
            scanning
              ? "bg-cyan-500/20 text-cyan-400 cursor-not-allowed"
              : "bg-cyan-500 text-white hover:bg-cyan-600 active:scale-[0.98]"
          )}
        >
          {scanning ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Scanning... {progress}%
            </>
          ) : (
            <>
              <Radar className="w-4 h-4" />
              Start Network Scan
            </>
          )}
        </button>
        {scanning && (
          <div className="mt-3 h-1.5 rounded-full bg-white/5 overflow-hidden">
            <motion.div
              animate={{ width: `${progress}%` }}
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
            />
          </div>
        )}
      </motion.div>

      {devices.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-2"
        >
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-semibold text-white">Found {devices.length} devices</h3>
            <span className="text-[10px] text-white/30">{devices.filter(d => d.status === 'online').length} online</span>
          </div>
          {devices.map((device, i) => {
            const Icon = getDeviceIcon(device.hostname);
            return (
              <motion.div
                key={device.ip}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors"
              >
                <div className={cn(
                  "w-9 h-9 rounded-xl flex items-center justify-center",
                  device.status === 'online' ? 'bg-emerald-500/10' : 'bg-white/5'
                )}>
                  <Icon className={cn("w-4.5 h-4.5", device.status === 'online' ? 'text-emerald-400' : 'text-white/30')} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-white truncate">{device.hostname}</p>
                  <p className="text-[11px] text-white/40">{device.ip} • {device.mac}</p>
                </div>
                <div className="flex items-center gap-2">
                  {device.signal && device.signal > 0 && (
                    <div className="flex gap-0.5">
                      {[1,2,3,4].map((bar) => (
                        <div key={bar} className={cn(
                          "w-1 rounded-full",
                          bar <= Math.ceil(device.signal! / 25) ? 'bg-emerald-400' : 'bg-white/10'
                        )} style={{ height: `${4 + bar * 3}px` }} />
                      ))}
                    </div>
                  )}
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    device.status === 'online' ? 'bg-emerald-400 animate-pulse' : 'bg-white/20'
                  )} />
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}

function ArpSpoofTab() {
  const [active, setActive] = useState(false);
  const [targetIp, setTargetIp] = useState('192.168.1.1');
  const [sniffing, setSniffing] = useState(false);
  const [dnsLogs, setDnsLogs] = useState<typeof mockDnsRecords>([]);
  const logEndRef = useRef<HTMLDivElement>(null);

  const toggleSpoof = () => {
    if (!active) {
      setActive(true);
      setTimeout(() => setSniffing(true), 1000);
    } else {
      setActive(false);
      setSniffing(false);
    }
  };

  useEffect(() => {
    if (sniffing) {
      const interval = setInterval(() => {
        setDnsLogs(prev => {
          const newLogs = [...prev, ...mockDnsRecords].slice(-20);
          return newLogs;
        });
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [sniffing]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [dnsLogs]);

  return (
    <div className="p-4 space-y-4 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "p-4 rounded-2xl border transition-all",
          active
            ? "bg-gradient-to-br from-red-500/20 to-rose-500/10 border-red-500/30"
            : "bg-white/5 border-white/10"
        )}
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-bold text-white">ARP Spoofing</h2>
            <p className="text-[11px] text-white/40">MITM Attack Module</p>
          </div>
          <div className={cn(
            "p-2 rounded-xl",
            active ? "bg-red-500/20" : "bg-white/5"
          )}>
            <Skull className={cn("w-6 h-6", active ? "text-red-400" : "text-white/30")} />
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-[11px] text-white/40 mb-1 block">Target Gateway</label>
            <input
              type="text"
              value={targetIp}
              onChange={(e) => setTargetIp(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-red-500/50"
              placeholder="192.168.1.1"
            />
          </div>
          <button
            onClick={toggleSpoof}
            className={cn(
              "w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2",
              active
                ? "bg-red-500 text-white hover:bg-red-600"
                : "bg-white/5 text-white/60 border border-white/10 hover:bg-white/10"
            )}
          >
            {active ? (
              <><StopCircle className="w-4 h-4" /> Stop ARP Spoofing</>
            ) : (
              <><Play className="w-4 h-4" /> Start ARP Spoofing</>
            )}
          </button>
        </div>

        {active && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="mt-3 p-3 rounded-xl bg-red-500/5 border border-red-500/10"
          >
            <p className="text-[11px] text-red-300">⚠️ ARP spoofing in progress • Targeting {targetIp} • Forwarding enabled</p>
          </motion.div>
        )}
      </motion.div>

      {/* DNS Sniffer */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="p-4 rounded-2xl bg-white/5 border border-white/10"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white">DNS Sniffer</h3>
          <div className="flex items-center gap-1.5">
            <div className={cn("w-1.5 h-1.5 rounded-full", sniffing ? "bg-green-400 animate-pulse" : "bg-white/20")} />
            <span className="text-[10px] text-white/40">{sniffing ? 'Listening' : 'Idle'}</span>
          </div>
        </div>
        <div className="h-40 overflow-y-auto space-y-1 rounded-xl bg-black/30 p-2 font-mono text-[10px]">
          {dnsLogs.length === 0 ? (
            <p className="text-white/20 text-center pt-12">Waiting for DNS queries...</p>
          ) : (
            dnsLogs.map((log, i) => (
              <div key={i} className="flex items-start gap-2 py-0.5">
                <span className="text-white/30 shrink-0">{log.timestamp}</span>
                <span className="text-cyan-400 shrink-0">{log.domain}</span>
                <span className="text-white/20">→</span>
                <span className="text-white/50 truncate">{log.destination}</span>
              </div>
            ))
          )}
          <div ref={logEndRef} />
        </div>
        <button
          onClick={() => setDnsLogs([])}
          className="mt-2 text-[10px] text-white/30 hover:text-white/60 transition-colors"
        >
          Clear logs
        </button>
      </motion.div>
    </div>
  );
}

function PortScanTab() {
  const [target, setTarget] = useState('192.168.1.1');
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<PortScanResult[]>([]);
  const [progress, setProgress] = useState(0);

  const handleScan = () => {
    setScanning(true);
    setProgress(0);
    setResults([]);
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setResults(mockPorts);
          setScanning(false);
          return 100;
        }
        return p + 2;
      });
    }, 50);
  };

  const openPorts = results.filter(r => r.state === 'open');

  return (
    <div className="p-4 space-y-4 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/20"
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-bold text-white">Port Scanner</h2>
            <p className="text-[11px] text-white/40">Ports 1-1024</p>
          </div>
          <Terminal className="w-8 h-8 text-amber-400" />
        </div>
        <input
          type="text"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm mb-3 focus:outline-none focus:border-amber-500/50"
          placeholder="Target IP"
        />
        <button
          onClick={handleScan}
          disabled={scanning}
          className={cn(
            "w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2",
            scanning
              ? "bg-amber-500/20 text-amber-400 cursor-not-allowed"
              : "bg-amber-500 text-white hover:bg-amber-600 active:scale-[0.98]"
          )}
        >
          {scanning ? (
            <><RefreshCw className="w-4 h-4 animate-spin" /> Scanning... {progress}%</>
          ) : (
            <><Search className="w-4 h-4" /> Scan Ports</>
          )}
        </button>
        {scanning && (
          <div className="mt-3 h-1.5 rounded-full bg-white/5 overflow-hidden">
            <motion.div
              animate={{ width: `${progress}%` }}
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500"
            />
          </div>
        )}
      </motion.div>

      {results.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-2"
        >
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-semibold text-white">
              Results for {target}
            </h3>
            <span className="text-[10px] text-green-400">{openPorts.length} open</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {results.map((port, i) => (
              <motion.div
                key={port.port}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.03 }}
                className={cn(
                  "p-3 rounded-xl border transition-all",
                  port.state === 'open'
                    ? 'bg-emerald-500/10 border-emerald-500/20'
                    : port.state === 'filtered'
                    ? 'bg-amber-500/10 border-amber-500/20'
                    : 'bg-white/5 border-white/5'
                )}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-lg font-bold text-white">{port.port}</span>
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    port.state === 'open' ? 'bg-emerald-400' : port.state === 'filtered' ? 'bg-amber-400' : 'bg-white/20'
                  )} />
                </div>
                <p className="text-[11px] font-medium text-white/60">{port.service}</p>
                <p className={cn(
                  "text-[10px] capitalize",
                  port.state === 'open' ? 'text-emerald-400' : port.state === 'filtered' ? 'text-amber-400' : 'text-white/30'
                )}>{port.state}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function InfoTab() {
  const info = mockNetworkInfo;
  return (
    <div className="p-4 space-y-4 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-green-500/10 border border-emerald-500/20"
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-white">My Network Info</h2>
          <Network className="w-8 h-8 text-emerald-400" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Interface', value: info.interface, icon: Cable },
            { label: 'IP Address', value: info.ip, icon: Globe },
            { label: 'MAC Address', value: info.mac, icon: Fingerprint },
            { label: 'Subnet Mask', value: info.subnet, icon: Route },
            { label: 'Gateway', value: info.gateway, icon: Route },
            { label: 'DNS', value: info.dns.join(', '), icon: Database },
          ].map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="p-3 rounded-xl bg-white/5 border border-white/5"
            >
              <item.icon className="w-4 h-4 text-emerald-400 mb-1.5" />
              <p className="text-[10px] text-white/40">{item.label}</p>
              <p className="text-[11px] font-medium text-white break-all">{item.value}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function DisconnectTab() {
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);
  const [disconnecting, setDisconnecting] = useState(false);
  const [disconnected, setDisconnected] = useState<string[]>([]);

  const handleDisconnect = () => {
    if (!selectedDevice) return;
    setDisconnecting(true);
    setTimeout(() => {
      setDisconnected(prev => [...prev, selectedDevice]);
      setDisconnecting(false);
      setSelectedDevice(null);
    }, 1500);
  };

  const handleDisconnectAll = () => {
    setDisconnecting(true);
    setTimeout(() => {
      setDisconnected(mockDevices.filter(d => d.ip !== '192.168.1.1').map(d => d.ip));
      setDisconnecting(false);
    }, 2500);
  };

  return (
    <div className="p-4 space-y-4 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-2xl bg-gradient-to-br from-orange-500/20 to-red-500/10 border border-orange-500/20"
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-bold text-white">Device Disconnector</h2>
            <p className="text-[11px] text-white/40">De-authentication Attack</p>
          </div>
          <Zap className="w-8 h-8 text-orange-400" />
        </div>

        <div className="space-y-2 mb-4">
          {mockDevices.filter(d => !disconnected.includes(d.ip)).slice(0, 6).map((device) => {
            const Icon = getDeviceIcon(device.hostname);
            return (
              <button
                key={device.ip}
                onClick={() => setSelectedDevice(device.ip)}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-xl border transition-all",
                  selectedDevice === device.ip
                    ? "bg-orange-500/10 border-orange-500/30"
                    : "bg-white/5 border-white/5 hover:bg-white/10"
                )}
              >
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-white/60" />
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-[13px] font-medium text-white truncate">{device.hostname}</p>
                  <p className="text-[11px] text-white/40">{device.ip}</p>
                </div>
                <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center" style={{
                  borderColor: selectedDevice === device.ip ? '#f97316' : '#ffffff22'
                }}>
                  {selectedDevice === device.ip && <div className="w-2.5 h-2.5 rounded-full bg-orange-400" />}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleDisconnect}
            disabled={!selectedDevice || disconnecting}
            className={cn(
              "flex-1 py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2",
              !selectedDevice || disconnecting
                ? "bg-white/5 text-white/30 cursor-not-allowed"
                : "bg-orange-500 text-white hover:bg-orange-600 active:scale-[0.98]"
            )}
          >
            {disconnecting ? (
              <><RefreshCw className="w-4 h-4 animate-spin" /> Disconnecting...</>
            ) : (
              <><Power className="w-4 h-4" /> Disconnect</>
            )}
          </button>
          <button
            onClick={handleDisconnectAll}
            disabled={disconnecting}
            className="py-3 px-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-semibold hover:bg-red-500/20 transition-all"
          >
            All
          </button>
        </div>
      </motion.div>

      {disconnected.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-red-500/5 border border-red-500/10"
        >
          <h3 className="text-sm font-semibold text-red-300 mb-2">Disconnected Devices</h3>
          <div className="space-y-1">
            {disconnected.map(ip => (
              <p key={ip} className="text-[11px] text-red-200/60">{ip} — De-authed</p>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function MacChangerTab() {
  const [currentMac, setCurrentMac] = useState('A4:5E:60:FE:DC:BA');
  const [customMac, setCustomMac] = useState('');
  const [changing, setChanging] = useState(false);
  const [changed, setChanged] = useState(false);

  const handleRandom = () => {
    setChanging(true);
    setTimeout(() => {
      const newMac = generateRandomMac();
      setCurrentMac(newMac);
      setChanging(false);
      setChanged(true);
      setTimeout(() => setChanged(false), 3000);
    }, 1500);
  };

  const handleCustom = () => {
    if (customMac.length < 17) return;
    setChanging(true);
    setTimeout(() => {
      setCurrentMac(customMac.toUpperCase());
      setChanging(false);
      setChanged(true);
      setTimeout(() => setChanged(false), 3000);
    }, 1500);
  };

  return (
    <div className="p-4 space-y-4 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-500/10 border border-violet-500/20"
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-bold text-white">MAC Address Changer</h2>
            <p className="text-[11px] text-white/40">Spoof your identity</p>
          </div>
          <Fingerprint className="w-8 h-8 text-violet-400" />
        </div>

        <div className="p-3 rounded-xl bg-black/30 mb-4">
          <p className="text-[10px] text-white/30 mb-1">Current MAC</p>
          <p className="text-lg font-mono font-bold text-white tracking-wider">{currentMac}</p>
        </div>

        {changed && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 mb-4"
          >
            <p className="text-[12px] text-emerald-300">✓ MAC address changed successfully!</p>
          </motion.div>
        )}

        <button
          onClick={handleRandom}
          disabled={changing}
          className={cn(
            "w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 mb-3",
            changing
              ? "bg-violet-500/20 text-violet-400 cursor-not-allowed"
              : "bg-violet-500 text-white hover:bg-violet-600 active:scale-[0.98]"
          )}
        >
          {changing ? (
            <><RefreshCw className="w-4 h-4 animate-spin" /> Changing...</>
          ) : (
            <><Shuffle className="w-4 h-4" /> Random MAC</>
          )}
        </button>

        <div className="flex gap-2">
          <input
            type="text"
            value={customMac}
            onChange={(e) => setCustomMac(e.target.value)}
            placeholder="00:11:22:33:44:55"
            className="flex-1 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-violet-500/50"
          />
          <button
            onClick={handleCustom}
            disabled={changing || customMac.length < 17}
            className={cn(
              "px-4 py-2.5 rounded-xl font-semibold text-sm transition-all",
              changing || customMac.length < 17
                ? "bg-white/5 text-white/30 cursor-not-allowed"
                : "bg-white/10 text-white hover:bg-white/20"
            )}
          >
            Set
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function HistoryTab() {
  return (
    <div className="p-4 space-y-4 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-blue-500/10 border border-indigo-500/20"
      >
        <h2 className="text-lg font-bold text-white mb-4">Scan History</h2>
        <div className="space-y-2">
          {mockHistory.map((entry, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5"
            >
              <div className={cn(
                "w-8 h-8 rounded-xl flex items-center justify-center shrink-0",
                entry.type === 'scan' ? 'bg-cyan-500/10' :
                entry.type === 'spoof' ? 'bg-red-500/10' :
                entry.type === 'port' ? 'bg-amber-500/10' :
                entry.type === 'disconnect' ? 'bg-orange-500/10' :
                'bg-violet-500/10'
              )}>
                {entry.type === 'scan' ? <Radar className="w-4 h-4 text-cyan-400" /> :
                 entry.type === 'spoof' ? <Skull className="w-4 h-4 text-red-400" /> :
                 entry.type === 'port' ? <Terminal className="w-4 h-4 text-amber-400" /> :
                 entry.type === 'disconnect' ? <Zap className="w-4 h-4 text-orange-400" /> :
                 <Fingerprint className="w-4 h-4 text-violet-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] text-white/80">{entry.details}</p>
                <p className="text-[10px] text-white/30">{entry.timestamp}</p>
              </div>
              <div className={cn(
                "px-2 py-0.5 rounded-full text-[9px] font-medium",
                entry.status === 'success' ? 'bg-emerald-500/10 text-emerald-400' :
                entry.status === 'warning' ? 'bg-amber-500/10 text-amber-400' :
                'bg-red-500/10 text-red-400'
              )}>
                {entry.status}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function SettingsTab() {
  const [settings, setSettings] = useState({
    autoScan: true,
    notifications: true,
    darkMode: true,
    stealthMode: false,
    packetLogging: true,
    autoReconnect: false,
    macSpoofing: false,
    saveHistory: true,
  });

  const toggle = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="p-4 space-y-4 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-2xl bg-gradient-to-br from-gray-500/20 to-slate-500/10 border border-gray-500/20"
      >
        <h2 className="text-lg font-bold text-white mb-4">Settings</h2>
        <div className="space-y-1">
          {[
            { key: 'autoScan' as const, label: 'Auto Network Scan', desc: 'Scan network on app start' },
            { key: 'notifications' as const, label: 'Push Notifications', desc: 'Alert on new devices' },
            { key: 'darkMode' as const, label: 'Dark Mode', desc: 'Always on — can\'t change' },
            { key: 'stealthMode' as const, label: 'Stealth Mode', desc: 'Hide ARP activity from logs' },
            { key: 'packetLogging' as const, label: 'Packet Logging', desc: 'Log all network packets' },
            { key: 'autoReconnect' as const, label: 'Auto Reconnect', desc: 'Reconnect after disconnect' },
            { key: 'macSpoofing' as const, label: 'MAC Spoofing', desc: 'Auto-spoof on connect' },
            { key: 'saveHistory' as const, label: 'Save History', desc: 'Keep scan history locally' },
          ].map((item, i) => (
            <motion.div
              key={item.key}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="flex items-center justify-between py-2.5"
            >
              <div>
                <p className="text-[13px] text-white">{item.label}</p>
                <p className="text-[10px] text-white/30">{item.desc}</p>
              </div>
              <button
                onClick={() => toggle(item.key)}
                className={cn(
                  "w-11 h-6 rounded-full transition-all relative",
                  settings[item.key] ? 'bg-violet-500' : 'bg-white/10'
                )}
              >
                <motion.div
                  animate={{ x: settings[item.key] ? 18 : 2 }}
                  className="w-5 h-5 rounded-full bg-white shadow-md absolute top-0.5"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </button>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
        <h3 className="text-sm font-semibold text-white mb-2">About</h3>
        <div className="space-y-1 text-[11px] text-white/40">
          <p>WiFi Manager v3.2.1</p>
          <p>Based on asgardOP/WiFi-Manager</p>
          <p>Built with React + Tailwind CSS</p>
          <p className="pt-2 text-white/20">⚠️ For educational purposes only</p>
        </div>
      </div>
    </div>
  );
}

// ===== Main App =====
export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0f23] flex flex-col items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20"
        >
          <Wifi className="w-8 h-8 text-white" />
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 text-sm text-white/40 font-medium"
        >
          Initializing modules...
        </motion.p>
        <div className="mt-6 w-48 h-1 rounded-full bg-white/5 overflow-hidden">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="w-1/2 h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-500"
          />
        </div>
        <p className="mt-2 text-[10px] text-white/20">Requesting root access...</p>
      </div>
    );
  }

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardTab />;
      case 'scanner': return <ScannerTab />;
      case 'arpspoof': return <ArpSpoofTab />;
      case 'portscan': return <PortScanTab />;
      case 'info': return <InfoTab />;
      case 'disconnect': return <DisconnectTab />;
      case 'macchanger': return <MacChangerTab />;
      case 'history': return <HistoryTab />;
      case 'settings': return <SettingsTab />;
      default: return <DashboardTab />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f23] text-white font-['Inter',system-ui,sans-serif] overflow-x-hidden">
      <StatusBar />
      <TopNav onMenuToggle={() => setMenuOpen(!menuOpen)} menuOpen={menuOpen} />
      <SideMenu isOpen={menuOpen} activeTab={activeTab} onTabChange={setActiveTab} onClose={() => setMenuOpen(false)} />

      <main className="pb-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
          >
            {renderTab()}
          </motion.div>
        </AnimatePresence>
      </main>

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} isOpen={!menuOpen} />
    </div>
  );
}

function Shuffle({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 3 21 3 21 8" />
      <line x1="4" y1="20" x2="21" y2="3" />
      <polyline points="21 16 21 21 16 21" />
      <line x1="15" y1="15" x2="21" y2="21" />
      <line x1="4" y1="4" x2="9" y2="9" />
    </svg>
  );
}
