const net = require('node:net');

function isPrivateOrLocalIp(host) {
  const ipType = net.isIP(host);
  if (!ipType) return false;
  if (ipType === 4) {
    const parts = host.split('.').map(Number);
    const [a, b] = parts;
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    return false;
  }
  const normalized = host.toLowerCase();
  return (
    normalized === '::1' ||
    normalized === '::' ||
    normalized.startsWith('fc') ||
    normalized.startsWith('fd') ||
    normalized.startsWith('fe80:')
  );
}

/**
 * Validates outbound HTTP(S) targets against SSRF risks:
 * - Requires HTTPS
 * - Blocks localhost, internal domains, and private/metadata IPs
 * - Enforces optional hostname allowlist
 */
function assertSafeOutboundUrl(rawUrl, { allowedHosts = null } = {}) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Blocked outbound request: invalid URL.');
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('Blocked outbound request: HTTPS protocol required.');
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    isPrivateOrLocalIp(host)
  ) {
    throw new Error('Blocked outbound request: private or internal host is not allowed (SSRF protection).');
  }

  if (Array.isArray(allowedHosts) && allowedHosts.length > 0) {
    const allowedSet = new Set(allowedHosts.map((h) => h.toLowerCase()));
    if (!allowedSet.has(host)) {
      throw new Error(`Blocked outbound request: host "${host}" is not in allowlist.`);
    }
  }

  return parsed.toString();
}

module.exports = { assertSafeOutboundUrl, isPrivateOrLocalIp };
