export interface NetworkDevice {
  ip: string;
  mac: string;
  vendor: string;
  hostname: string;
  status: 'online' | 'offline';
  signal?: number;
}

export interface PortScanResult {
  port: number;
  service: string;
  state: 'open' | 'closed' | 'filtered';
}

export interface NetworkInfo {
  interface: string;
  ip: string;
  mac: string;
  subnet: string;
  gateway: string;
  dns: string[];
}

export interface DnsRecord {
  timestamp: string;
  domain: string;
  type: string;
  source: string;
  destination: string;
}

export interface ScanHistory {
  timestamp: string;
  type: 'scan' | 'spoof' | 'port' | 'disconnect' | 'mac';
  details: string;
  status: 'success' | 'warning' | 'error';
}
