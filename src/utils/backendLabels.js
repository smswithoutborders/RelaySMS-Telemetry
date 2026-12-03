// ==============================|| BACKEND VALUES → WHAT THE DASHBOARD SHOWS ||============================== //
//
// Every raw value the Publisher API sends that the dashboard turns into words lives here. If the backend renames a value
// (say `method: "session"` becomes `"web"`) or adds one, change it in this file only. Each section names where the values
// come from in RelaySMS-Publisher. Anything not listed falls back to a readable version of the raw value.
//
// Permission (scope) wording lives with the permission rules in utils/scopes.js.

// ---- Publications: /v1/stats/publications (publisher/tasks/publication_task.py) ---- //

export const PUBLICATION_STATUS = {
  published: 'Published',
  rejected: 'Rejected',
  failed: 'Failed'
};

// Ingestion protocols. Also used for routing numbers' protocols.
export const PROTOCOLS = {
  sms: 'SMS',
  https: 'HTTPS',
  smtp: 'SMTP'
};

// platform_name → display name and logo (files in /public). `invertInDark` turns a black logo white in dark mode.
const publicFile = (name) => `${import.meta.env.BASE_URL}${name}`;

export const PLATFORMS = {
  gmail: { name: 'Gmail', logo: publicFile('Gmail_icon.svg') },
  twitter: { name: 'Twitter', logo: publicFile('x-twitter-brands-solid.svg'), invertInDark: true },
  x: { name: 'X', logo: publicFile('x-twitter-brands-solid.svg'), invertInDark: true },
  telegram: { name: 'Telegram', logo: publicFile('telegram.png') },
  bluesky: { name: 'Bluesky', logo: publicFile('Bluesky_Logo.png') },
  mastodon: { name: 'Mastodon', logo: publicFile('mastodon.svg') },
  slack: { name: 'Slack', logo: publicFile('slack.png') },
  email_bridge: { name: 'Email Bridge', logo: publicFile('RelaySMS-Icon-Default.png') },
  rmail: { name: 'Rmail', logo: publicFile('RelaySMS-Icon-Default.png') }
};

// platform_name is null when a publication failed or was rejected before the platform was known.
export const NO_PLATFORM = { short: 'Unknown', long: 'Unknown (stopped before the platform was known)' };

// failure_reason → friendlier wording. Reasons not listed are shown as the Publisher wrote them.
// Rejected publications use the same field for why they were refused.
export const FAILURE_REASONS = {
  unexpected_error: 'Unexpected error',
  protocol_not_allowed: 'Protocol not allowed',
  offline_tag_missing: 'Offline tag missing',
  offline_tag_invalid: 'Offline tag invalid'
};

// ---- Tokens: /v1/stats/tokens (publisher/models/token_stats.py: TokenEvent) ---- //

// A token is a linked account: stored when someone links it, deleted when they revoke it or it goes unused.
export const TOKEN_EVENTS = {
  linked: 'Linked',
  revoked: 'Revoked',
  expired: 'Expired'
};

// How the account was linked, shown as "Sign-in method" (publisher/models/platform_adapter.py: PROTOCOL_NAMES).
export const TOKEN_PROTOCOLS = {
  oauth2: 'Platform sign-in (OAuth)',
  pnba: 'Phone number'
};

// ---- Platforms: /v1/platforms (lib_relaysms_payload_specs: V1PayloadsSupportedProtocols, V1ContentCategories) ---- //

export const PLATFORM_AUTH = { 0: 'OAuth 2.0', 1: 'Phone number' };
export const PLATFORM_CATEGORIES = { 0: 'Email', 1: 'Message', 2: 'Text', 3: 'Bridge' };

// ---- Platform adapters: /v1/platforms/adapters (publisher/api/rest/v1/platform_adapters.py, platforms/adapter_config.py) ---- //

export const ADAPTER_STATUS = {
  enabled: 'Enabled',
  disabled: 'Disabled',
  configured: 'Ready',
  unconfigured: 'Needs setup'
};

// Install and update jobs.
export const ADAPTER_JOB_ACTIONS = { install: 'Install', update: 'Update' };
export const ADAPTER_JOB_STATES = {
  queued: { label: 'Waiting', color: '#64748B', done: false },
  running: { label: 'Running', color: 'primary.main', done: false },
  succeeded: { label: 'Done', color: 'success.dark', done: true },
  failed: { label: 'Failed', color: 'error.dark', done: true }
};

// Setting and setup field types (FieldType): how each is entered.
export const ADAPTER_FIELD_TYPES = {
  string: 'Text',
  integer: 'Whole number',
  boolean: 'On or off',
  list: 'Press Enter or type a comma after each one.',
  file: 'File'
};

// ---- Routing numbers: /v1/gateway-clients/registry (publisher/gateway_clients/manager.py) ---- //

export const GATEWAY_CLIENT_STATUS = { enabled: 'Enabled', disabled: 'Disabled' };

export const GATEWAY_CLIENT_FIELDS = {
  msisdn: 'Number',
  country: 'Country',
  operator: 'Operator',
  operator_code: 'Operator code',
  protocols: 'Protocols'
};

// Suggest endpoint's `match`: how sure the lookup is about the number's network.
export const SUGGEST_MATCH = {
  carrier: '',
  region: 'The carrier is unknown, so pick the network below.',
  none: "This number couldn't be placed. Fill in the country and operator below."
};

// ---- Users: /v1/creds ---- //

export const CREDENTIAL_STATUS = { active: 'Active', disabled: 'Disabled' };

// ---- Logs: /v1/audit-events (publisher/models/audit_event.py: AuditAction, AuditOutcome, AREA_SCOPES) ---- //

// action → label and area. The area decides the group in the Action filter and whether the target is a user.
export const AUDIT_ACTIONS = {
  'auth.login': { label: 'Signed in', area: 'auth' },
  'auth.logout': { label: 'Signed out', area: 'auth' },
  'creds.create': { label: 'Added manager', area: 'creds' },
  'creds.update': { label: 'Changed manager', area: 'creds' },
  'creds.reset_password': { label: 'Reset password', area: 'creds' },
  'creds.revoke_sessions': { label: 'Signed manager out everywhere', area: 'creds' },
  'creds.delete': { label: 'Removed manager', area: 'creds' },
  'platforms.add': { label: 'Installed platform', area: 'platforms' },
  'platforms.update': { label: 'Updated platform', area: 'platforms' },
  'platforms.remove': { label: 'Removed platform', area: 'platforms' },
  'platforms.enable': { label: 'Enabled platform', area: 'platforms' },
  'platforms.disable': { label: 'Disabled platform', area: 'platforms' },
  'platforms.configure': { label: 'Changed platform settings', area: 'platforms' },
  'platforms.setup': { label: 'Ran platform setup', area: 'platforms' },
  'gateway_clients.create': { label: 'Added routing number', area: 'gateway_clients' },
  'gateway_clients.update': { label: 'Changed routing number', area: 'gateway_clients' },
  'gateway_clients.enable': { label: 'Enabled routing number', area: 'gateway_clients' },
  'gateway_clients.disable': { label: 'Disabled routing number', area: 'gateway_clients' },
  'gateway_clients.delete': { label: 'Removed routing number', area: 'gateway_clients' }
};

// A failed auth.login reads better as its own phrase.
export const FAILED_LOGIN_LABEL = 'Sign-in failed';

export const AUDIT_AREAS = [
  { id: 'auth', label: 'Sign-ins' },
  { id: 'creds', label: 'Managers' },
  { id: 'platforms', label: 'Platforms' },
  { id: 'gateway_clients', label: 'Routing numbers' }
];

export const AUDIT_OUTCOMES = {
  success: { label: 'Success', color: 'success.dark' },
  denied: { label: 'Denied', color: '#c2760c' },
  failed: { label: 'Failed', color: 'error.dark' }
};

// details.method on sign-in and sign-out events.
export const LOGIN_METHODS = {
  session: 'dashboard',
  basic: 'API, username and password'
};

// ---- Fallbacks ---- //

// "email_bridge" → "Email Bridge" for values not listed above.
export function humanize(value) {
  if (value === null || value === undefined || value === '') return '';
  return String(value)
    .split(/[_\s]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export const label = {
  status: (value) => PUBLICATION_STATUS[value] ?? humanize(value),
  tokenEvent: (value) => TOKEN_EVENTS[value] ?? humanize(value),
  tokenProtocol: (value) => (value ? (TOKEN_PROTOCOLS[value.toLowerCase()] ?? value.toUpperCase()) : 'Unknown'),
  protocol: (value) => (value ? (PROTOCOLS[value.toLowerCase()] ?? value.toUpperCase()) : 'Unknown'),
  platform: (value) => (value ? (PLATFORMS[value.toLowerCase()]?.name ?? humanize(value)) : NO_PLATFORM.short),
  failureReason: (value) => (value ? (FAILURE_REASONS[value] ?? value) : 'No reason recorded'),
  loginMethod: (value) => LOGIN_METHODS[value] ?? value
};
