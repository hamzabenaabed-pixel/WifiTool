import { NetworkDevice, PortScanResult, NetworkInfo, DnsRecord, ScanHistory } from '../types';

export const mockDevices: NetworkDevice[] = [
  { ip: '192.168.1.1', mac: '00:11:22:33:44:55', vendor: 'TP-Link Technologies', hostname: 'router.home', status: 'online', signal: 100 },
  { ip: '192.168.1.101', mac: 'A4:5E:60:12:34:56', vendor: 'Samsung Electronics', hostname: 'galaxy-s24', status: 'online', signal: 92 },
  { ip: '192.168.1.102', mac: 'B8:09:8A:78:90:AB', vendor: 'Intel Corporate', hostname: 'laptop-acer', status: 'online', signal: 88 },
  { ip: '192.168.1.103', mac: 'DC:45:32:DE:F0:12', vendor: 'Apple Inc.', hostname: 'iPhone-15-Pro', status: 'online', signal: 75 },
  { ip: '192.168.1.104', mac: 'E8:4E:06:34:56:78', vendor: 'Raspberry Pi Foundation', hostname: 'pi-media-server', status: 'online', signal: 65 },
  { ip: '192.168.1.105', mac: 'F0:2F:74:90:12:34', vendor: 'Amazon Technologies', hostname: 'echo-dot-4th', status: 'online', signal: 82 },
  { ip: '192.168.1.106', mac: '00:1B:44:56:78:9A', vendor: 'Google Inc.', hostname: 'nest-hub-max', status: 'offline', signal: 0 },
  { ip: '192.168.1.107', mac: '30:AE:7B:23:45:67', vendor: 'Xiaomi Communications', hostname: 'mi-band-pro', status: 'online', signal: 45 },
  { ip: '192.168.1.108', mac: '50:6A:03:89:AB:CD', vendor: 'LG Electronics', hostname: 'lg-tv-oled', status: 'offline', signal: 0 },
  { ip: '192.168.1.109', mac: '70:4C:A5:12:34:56', vendor: 'Sony Corporation', hostname: 'ps5-console', status: 'online', signal: 70 },
];

export const mockPorts: PortScanResult[] = [
  { port: 22, service: 'SSH', state: 'open' },
  { port: 80, service: 'HTTP', state: 'open' },
  { port: 443, service: 'HTTPS', state: 'open' },
  { port: 53, service: 'DNS', state: 'open' },
  { port: 21, service: 'FTP', state: 'closed' },
  { port: 23, service: 'Telnet', state: 'closed' },
  { port: 25, service: 'SMTP', state: 'closed' },
  { port: 110, service: 'POP3', state: 'filtered' },
  { port: 143, service: 'IMAP', state: 'filtered' },
  { port: 445, service: 'SMB', state: 'open' },
  { port: 3389, service: 'RDP', state: 'closed' },
  { port: 8080, service: 'HTTP-Proxy', state: 'open' },
];

export const mockNetworkInfo: NetworkInfo = {
  interface: 'Wi-Fi 2 (802.11ax)',
  ip: '192.168.1.100',
  mac: 'A4:5E:60:FE:DC:BA',
  subnet: '255.255.255.0',
  gateway: '192.168.1.1',
  dns: ['8.8.8.8', '1.1.1.1'],
};

export const mockDnsRecords: DnsRecord[] = [
  { timestamp: '14:23:45', domain: 'google.com', type: 'A', source: '192.168.1.101', destination: '142.250.80.46' },
  { timestamp: '14:23:47', domain: 'youtube.com', type: 'AAAA', source: '192.168.1.101', destination: '2a00:1450:4005:80a::200e' },
  { timestamp: '14:24:01', domain: 'facebook.com', type: 'A', source: '192.168.1.102', destination: '157.240.1.35' },
  { timestamp: '14:24:05', domain: 'instagram.com', type: 'A', source: '192.168.1.103', destination: '31.13.79.174' },
  { timestamp: '14:24:12', domain: 'netflix.com', type: 'A', source: '192.168.1.109', destination: '54.237.130.192' },
  { timestamp: '14:24:18', domain: 'github.com', type: 'A', source: '192.168.1.102', destination: '140.82.121.3' },
  { timestamp: '14:24:25', domain: 'spotify.com', type: 'A', source: '192.168.1.104', destination: '35.186.224.25' },
  { timestamp: '14:24:33', domain: 'twitter.com', type: 'AAAA', source: '192.168.1.101', destination: '104.244.42.65' },
  { timestamp: '14:24:41', domain: 'reddit.com', type: 'A', source: '192.168.1.103', destination: '151.101.193.140' },
  { timestamp: '14:24:50', domain: 'amazon.com', type: 'A', source: '192.168.1.105', destination: '176.32.103.205' },
];

export const mockHistory: ScanHistory[] = [
  { timestamp: '14:20:00', type: 'scan', details: 'Network scan completed - 10 devices found', status: 'success' },
  { timestamp: '14:18:30', type: 'port', details: 'Port scan on 192.168.1.1 - 4 open ports', status: 'success' },
  { timestamp: '14:15:00', type: 'spoof', details: 'ARP spoofing started on gateway', status: 'warning' },
  { timestamp: '14:10:00', type: 'mac', details: 'MAC address changed to random', status: 'success' },
  { timestamp: '14:05:00', type: 'disconnect', details: 'De-authed device 192.168.1.106', status: 'warning' },
  { timestamp: '14:00:00', type: 'spoof', details: 'DNS sniffing detected facebook.com query', status: 'success' },
  { timestamp: '13:55:00', type: 'scan', details: 'Network scan completed - 8 devices found', status: 'success' },
  { timestamp: '13:45:00', type: 'port', details: 'Port scan on 192.168.1.102 - 3 open ports', status: 'success' },
];

// WPA key generation utilities
export const wpaKeyAlgorithms = [
  { id: 'pbkdf2', name: 'PBKDF2-SHA1', description: 'Standard WPA/WPA2 key derivation' },
  { id: 'pmkid', name: 'PMKID', description: 'PMKID-based hashcat attack' },
  { id: 'wpapsk', name: 'WPA-PSK', description: 'Pre-shared key brute force' },
];
