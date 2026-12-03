import adminApi from './admin';

// ==============================|| PUBLISHER API ||============================== //

// Drops empty filters and serializes dates; the API reads ISO-8601 and assumes UTC without an offset.
function cleanParams(params) {
  const result = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    if (Array.isArray(value) && value.length === 0) return;
    result[key] = typeof value?.toISOString === 'function' ? value.toISOString() : value;
  });
  return result;
}

// ---- publication stats ---- //

export async function getPublicationSummary({ groupBy = ['status'], interval, filters = {} } = {}, config) {
  const { data } = await adminApi.get('stats/publications/summary', {
    ...config,
    params: cleanParams({ ...filters, group_by: groupBy, interval })
  });
  return data;
}

export async function listPublications({ filters = {}, limit = 50, cursor } = {}, config) {
  const { data } = await adminApi.get('stats/publications', {
    ...config,
    params: cleanParams({ ...filters, limit, cursor })
  });
  return {
    data: data.data,
    nextCursor: cursorFromLink(data.next),
    prevCursor: cursorFromLink(data.prev)
  };
}

// ---- token stats (stats:tokens:read) ---- //

// filters: { event, platform_name, protocol, since, until }. groupBy: any of event, platform_name, protocol.
export async function getTokenSummary({ groupBy = ['event'], interval, filters = {} } = {}, config) {
  const { data } = await adminApi.get('stats/tokens/summary', {
    ...config,
    params: cleanParams({ ...filters, group_by: groupBy, interval })
  });
  return data;
}

// Token events (linked, revoked, expired), newest first.
export async function listTokenEvents({ filters = {}, limit = 50, cursor } = {}, config) {
  const { data } = await adminApi.get('stats/tokens', {
    ...config,
    params: cleanParams({ ...filters, limit, cursor })
  });
  return {
    data: data.data,
    nextCursor: cursorFromLink(data.next),
    prevCursor: cursorFromLink(data.prev)
  };
}

// Tokens stored right now per platform and protocol, and how many were used since activeSince (default: 30 days ago).
// Not limited to a date range: it's a count of what exists today.
export async function getLinkedTokens({ activeSince } = {}, config) {
  const { data } = await adminApi.get('stats/tokens/linked', { ...config, params: cleanParams({ active_since: activeSince }) });
  return data;
}

// ---- audit log ---- //

// filters: { since, until, action, actor, target }. The API only returns areas the caller can view.
export async function listAuditEvents({ filters = {}, limit = 50, cursor } = {}, config) {
  const { data } = await adminApi.get('audit-events', {
    ...config,
    params: cleanParams({ ...filters, limit, cursor })
  });
  return {
    data: data.data,
    nextCursor: cursorFromLink(data.next),
    prevCursor: cursorFromLink(data.prev)
  };
}

function cursorFromLink(link) {
  if (!link) return null;
  try {
    return new URL(link, window.location.origin).searchParams.get('cursor');
  } catch {
    return null;
  }
}

// ---- catalog ---- //

export async function listPlatforms(config) {
  const { data } = await adminApi.get('platforms', config);
  return data;
}

// The registry: every client, disabled ones included, with who added and last changed it. Needs gc:read.
export async function listGatewayClientRegistry(config) {
  const { data } = await adminApi.get('gateway-clients/registry', config);
  return data;
}

// Country, operator and PLMN candidates for a number, to confirm before adding. Needs gc:write.
export async function suggestGatewayClient(msisdn, config) {
  const { data } = await adminApi.get('gateway-clients/registry/suggest', { ...config, params: { msisdn } });
  return data;
}

// Country, operator and operator code are resolved by the server when left out.
export async function createGatewayClient(client) {
  const { data } = await adminApi.post('gateway-clients/registry', cleanParams(client));
  return data;
}

// The current registry entry and its ETag.
export async function getGatewayClient(id, config) {
  const response = await adminApi.get(`gateway-clients/registry/${encodeURIComponent(id)}`, config);
  return { client: response.data, etag: response.headers.etag };
}

// changes: any of { country, operator, operator_code, protocols, enabled }; omitted fields stay as they are.
export async function updateGatewayClient(id, changes, etag) {
  const { data } = await adminApi.patch(`gateway-clients/registry/${encodeURIComponent(id)}`, changes, {
    headers: { 'If-Match': etag }
  });
  return data;
}

export async function deleteGatewayClient(id, etag) {
  await adminApi.delete(`gateway-clients/registry/${encodeURIComponent(id)}`, { headers: { 'If-Match': etag } });
}

// Public list: enabled clients only, no login details.
export async function listGatewayClients(config) {
  const { data } = await adminApi.get('gateway-clients', config);
  return data;
}

// ---- platform adapters ---- //

// Every installed adapter, disabled ones included, with version and status. Needs platforms:read.
export async function listPlatformAdapters(config) {
  const { data } = await adminApi.get('platforms/adapters', config);
  return data;
}

const adapterPath = (id) => `platforms/adapters/${encodeURIComponent(id)}`;

// The adapter and its ETag (see the concurrency note above).
export async function getPlatformAdapter(id, config) {
  const response = await adminApi.get(adapterPath(id), config);
  return { adapter: response.data, etag: response.headers.etag };
}

export async function setPlatformAdapterEnabled(id, enabled, etag) {
  const { data } = await adminApi.patch(adapterPath(id), { enabled }, { headers: { 'If-Match': etag } });
  return data;
}

// Refused (409) while accounts are linked through it.
export async function uninstallPlatformAdapter(id, etag) {
  await adminApi.delete(adapterPath(id), { headers: { 'If-Match': etag } });
}

export async function installPlatformAdapter({ source_url, tag }) {
  const { data } = await adminApi.post('platforms/adapters', cleanParams({ source_url, tag }));
  return data;
}

export async function updatePlatformAdapter(id, tag) {
  const { data } = await adminApi.post(`${adapterPath(id)}/update`, cleanParams({ tag }));
  return data;
}

export async function getAdapterJob(jobId, config) {
  const { data } = await adminApi.get(`platforms/adapters/jobs/${encodeURIComponent(jobId)}`, config);
  return data;
}

// The last 20 installs and updates, newest first.
export async function listAdapterJobs(id, config) {
  const { data } = await adminApi.get(`${adapterPath(id)}/jobs`, config);
  return data;
}

// Settings and setup inputs, with the ETag to send back. Administrators only. Secret values are never returned.
export async function getAdapterConfig(id, config) {
  const response = await adminApi.get(`${adapterPath(id)}/config`, config);
  return { config: response.data, etag: response.headers.etag };
}

// settings: only the ones to change; null removes one. Returns the new config; its ETag is in the response.
export async function updateAdapterConfig(id, settings, etag) {
  const response = await adminApi.patch(`${adapterPath(id)}/config`, { settings }, { headers: { 'If-Match': etag } });
  return { config: response.data, etag: response.headers.etag };
}

// Runs the adapter's own setup with these inputs and replaces its settings.
export async function runAdapterSetup(id, inputs, etag) {
  const response = await adminApi.post(`${adapterPath(id)}/setup`, { inputs }, { headers: { 'If-Match': etag } });
  return { config: response.data, etag: response.headers.etag };
}

// ---- credentials ---- //

export async function listCredentials(config) {
  const { data } = await adminApi.get('creds', config);
  return data;
}

export async function createCredential({ username, scopes }) {
  const { data } = await adminApi.post('creds', { username, scopes });
  return data;
}

// The current credential and its ETag (see the concurrency note above).
export async function getCredential(username, config) {
  const response = await adminApi.get(`creds/${encodeURIComponent(username)}`, config);
  return { credential: response.data, etag: response.headers.etag };
}

export async function updateCredential(username, changes, etag) {
  const { data } = await adminApi.patch(`creds/${encodeURIComponent(username)}`, changes, { headers: { 'If-Match': etag } });
  return data;
}

export async function resetCredentialPassword(username, etag) {
  const { data } = await adminApi.post(`creds/${encodeURIComponent(username)}/reset-password`, null, {
    headers: { 'If-Match': etag }
  });
  return data;
}

export async function revokeCredentialSessions(username) {
  await adminApi.post(`creds/${encodeURIComponent(username)}/revoke-sessions`);
}

export async function deleteCredential(username, etag) {
  await adminApi.delete(`creds/${encodeURIComponent(username)}`, { headers: { 'If-Match': etag } });
}

// ---- server keys ---- //

// The static X25519 public keys apps use for gRPC v3 encryption: [{ key_id, public_key }], public_key base64url. Public, no scope.
export async function listServerKeys(config) {
  const { data } = await adminApi.get('server-keys', config);
  return data;
}

export async function getServerKey(keyId, config) {
  const { data } = await adminApi.get(`server-keys/${encodeURIComponent(keyId)}`, config);
  return data;
}
