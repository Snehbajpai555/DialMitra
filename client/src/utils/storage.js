const KEYS = {
  people: 'dialmitra_people',
  opportunities: 'dialmitra_opportunities',
  drives: 'dialmitra_drives',
  templates: 'dialmitra_templates',
  calls: 'dialmitra_calls',
  chats: 'dialmitra_chats',
  ai: 'dialmitra_ai',
  profile: 'dialmitra_profile',
  notifications: 'dialmitra_notifications',
};

const initialPeople = [
  { id: 'p-1001', name: 'Aarav Mehta', phone: '+91 98765 12001', email: 'aarav.mehta@example.in', company: 'Blueleaf Technologies', tag: 'Enterprise', status: 'Active', lastContact: 'Today' },
  { id: 'p-1002', name: 'Diya Sharma', phone: '+91 98765 12002', email: 'diya.sharma@example.in', company: 'Northstar Retail', tag: 'Priority', status: 'Active', lastContact: 'Yesterday' },
  { id: 'p-1003', name: 'Kabir Patel', phone: '+91 98765 12003', email: 'kabir.patel@example.in', company: 'Patel & Sons', tag: 'New lead', status: 'New', lastContact: 'Never' },
  { id: 'p-1004', name: 'Ananya Iyer', phone: '+91 98765 12004', email: 'ananya.iyer@example.in', company: 'Aster Health', tag: 'Follow-up', status: 'Active', lastContact: '2 days ago' },
  { id: 'p-1005', name: 'Vivaan Singh', phone: '+91 98765 12005', email: 'vivaan.singh@example.in', company: 'Meridian Finance', tag: 'Enterprise', status: 'Active', lastContact: '3 days ago' },
  { id: 'p-1006', name: 'Saanvi Reddy', phone: '+91 98765 12006', email: 'saanvi.reddy@example.in', company: 'Cedar Learning', tag: 'New lead', status: 'New', lastContact: 'Never' },
  { id: 'p-1007', name: 'Arjun Nair', phone: '+91 98765 12007', email: 'arjun.nair@example.in', company: 'Orbit Logistics', tag: 'Priority', status: 'Active', lastContact: 'Today' },
  { id: 'p-1008', name: 'Myra Kapoor', phone: '+91 98765 12008', email: 'myra.kapoor@example.in', company: 'Juniper Foods', tag: 'Follow-up', status: 'Inactive', lastContact: '1 week ago' },
  { id: 'p-1009', name: 'Reyansh Gupta', phone: '+91 98765 12009', email: 'reyansh.gupta@example.in', company: 'Evergreen Mobility', tag: 'Enterprise', status: 'Active', lastContact: '4 days ago' },
];

const stages = ['Lead Generated', 'Calling', 'Interested', 'Action', 'Follow-up'];
const initialOpportunities = initialPeople.slice(0, 9).map((person, index) => ({
  id: `o-${index + 2001}`,
  personId: person.id,
  name: person.name,
  phone: person.phone,
  company: person.company,
  stage: stages[index % stages.length],
  value: [48000, 72500, 32000, 110000, 56000, 89000, 42000, 67000, 95000][index],
  source: ['Website', 'Referral', 'Call', 'WhatsApp'][index % 4],
  updatedAt: new Date(Date.now() - index * 86400000).toISOString(),
}));

const initialDrives = [
  { id: 'd-3001', name: 'Q4 Renewal Outreach', type: 'Renewal', audience: 'Existing customers', date: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10), status: 'Active', calls: 184, target: 300, connected: 112 },
  { id: 'd-3002', name: 'North Region Launch', type: 'Product launch', audience: 'New prospects', date: new Date(Date.now() + 86400000 * 5).toISOString().slice(0, 10), status: 'Paused', calls: 96, target: 240, connected: 54 },
  { id: 'd-3003', name: 'September Follow-ups', type: 'Follow-up', audience: 'Open opportunities', date: new Date(Date.now() - 86400000 * 4).toISOString().slice(0, 10), status: 'Completed', calls: 210, target: 210, connected: 148 },
];

const initialTemplates = [
  { id: 't-4001', name: 'First conversation', category: 'Call Script', content: 'Hello {{name}}, this is {{agent}} from DialMitra. Is this a good time to talk?', updatedAt: new Date().toISOString() },
  { id: 't-4002', name: 'Product introduction', category: 'WhatsApp Message', content: 'Hi {{name}}, thanks for your interest. Here is a quick overview of how we can help {{company}}.', updatedAt: new Date().toISOString() },
  { id: 't-4003', name: 'Meeting follow-up', category: 'Email', content: 'Hi {{name}}, thank you for your time today. I have included the next steps we discussed.', updatedAt: new Date().toISOString() },
  { id: 't-4004', name: 'No answer follow-up', category: 'Call Script', content: 'Hi {{name}}, I tried reaching you earlier. Please let me know when it is convenient to connect.', updatedAt: new Date().toISOString() },
  { id: 't-4005', name: 'Share brochure', category: 'WhatsApp Message', content: 'Hello {{name}}, sharing the brochure we discussed. Happy to answer any questions.', updatedAt: new Date().toISOString() },
  { id: 't-4006', name: 'Proposal recap', category: 'Email', content: 'Hi {{name}}, attached is the proposal for {{company}}. I look forward to hearing your thoughts.', updatedAt: new Date().toISOString() },
];

const initialCalls = initialPeople.slice(0, 9).map((person, index) => ({
  id: `c-${index + 5001}`,
  personId: person.id,
  name: person.name,
  phone: person.phone,
  agent: ['Priya Shah', 'Rohan Das', 'Neha Kulkarni'][index % 3],
  outcome: ['Connected', 'Connected', 'Missed', 'Busy', 'No Answer', 'Connected'][index % 6],
  duration: [245, 180, 0, 36, 0, 312, 124, 0, 204][index],
  date: new Date(Date.now() - index * 3600000).toISOString(),
  recording: true,
}));

const initialChats = {
  'p-1001': [
    { id: 'm-1', direction: 'in', text: 'Hi, I would like to know more about the enterprise plan.', time: '10:14 AM', status: 'Read' },
    { id: 'm-2', direction: 'out', text: 'Hello Aarav, happy to help. What features are most important for your team?', time: '10:18 AM', status: 'Read' },
  ],
  'p-1002': [
    { id: 'm-3', direction: 'in', text: 'Could you share the details we discussed?', time: 'Yesterday', status: 'Read' },
    { id: 'm-4', direction: 'out', text: 'Of course, I will send the overview here shortly.', time: 'Yesterday', status: 'Delivered' },
  ],
  'p-1003': [
    { id: 'm-5', direction: 'in', text: 'Please call me after 4 PM.', time: 'Monday', status: 'Read' },
  ],
};

const initialState = {
  [KEYS.people]: initialPeople,
  [KEYS.opportunities]: initialOpportunities,
  [KEYS.drives]: initialDrives,
  [KEYS.templates]: initialTemplates,
  [KEYS.calls]: initialCalls,
  [KEYS.chats]: initialChats,
  [KEYS.ai]: { enabled: false, voice: 'Aarav', language: 'Hindi', tone: 'Friendly', prompt: 'Greet the customer, understand their needs, and offer a helpful next step.', testTranscript: [], callsToday: 42, successRate: 91, avgDuration: 166 },
  [KEYS.profile]: { name: '', email: '', company: 'DialMitra Workspace', phone: '', role: 'Administrator' },
  [KEYS.notifications]: { email: true, campaign: true, followUp: true, weekly: false },
};

function read(key) {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) return JSON.parse(raw);
  } catch (error) {
    console.error(`Could not read ${key} from local storage`, error);
  }
  const seeded = initialState[key];
  if (seeded !== undefined) {
    localStorage.setItem(key, JSON.stringify(seeded));
    return structuredClone(seeded);
  }
  return null;
}

export function getStored(key) {
  return read(KEYS[key] || key);
}

export function setStored(key, value) {
  const storageKey = KEYS[key] || key;
  localStorage.setItem(storageKey, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent('dialmitra:storage', { detail: { key: storageKey, value } }));
  return value;
}

export function updateStored(key, updater) {
  const current = getStored(key);
  return setStored(key, updater(current));
}

export function makeId(prefix = 'item') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const OPPORTUNITY_STAGES = stages;
export const STORAGE_KEYS = KEYS;
