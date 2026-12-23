export const ROLE_ACCESS = {
  admin: ['/dashboard', '/contacts', '/leads', '/pipeline', '/campaigns', '/call-logs', '/ai-agent', '/whatsapp', '/templates', '/reports', '/settings', '/help'],
  manager: ['/dashboard', '/contacts', '/leads', '/pipeline', '/campaigns', '/call-logs', '/ai-agent', '/whatsapp', '/templates', '/reports', '/help'],
  team_leader: ['/dashboard', '/contacts', '/leads', '/pipeline', '/call-logs', '/whatsapp', '/templates', '/help'],
  agent: ['/dashboard', '/leads', '/pipeline', '/call-logs', '/ai-agent', '/whatsapp', '/templates', '/help'],
};

export const ROLE_LABEL = {
  admin: 'Admin',
  manager: 'Manager',
  team_leader: 'Team Leader',
  agent: 'Agent',
};

export const ROLE_DESC = {
  admin: 'Manage users, settings and operations.',
  manager: 'Manage team and activities.',
  team_leader: 'Manage assigned agents and data.',
  agent: 'Handle assigned tasks.',
};

export function getUser() {
  try { return JSON.parse(localStorage.getItem('dialmitra_user') || localStorage.getItem('user') || 'null'); }
  catch { return null; }
}

export function getRole() {
  return String(getUser()?.role || '').toLowerCase();
}

export function canAccess(path) {
  return ROLE_ACCESS[getRole()]?.includes(path) || false;
}
