import { useCallback, useEffect, useState } from 'react';

// project imports
import { getErrorMessage } from 'api/admin';
import { getLinkedTokens, getTokenSummary } from 'api/publisher';
import { previousRange } from 'utils/publications';

// ==============================|| TOKEN STATS ||============================== //

export const TOKEN_EVENT_KEYS = ['linked', 'revoked', 'expired'];
const emptyCounts = () => ({ total: 0, linked: 0, revoked: 0, expired: 0 });

function countByEvent(groups) {
  const totals = emptyCounts();
  groups.forEach(({ event, count }) => {
    totals.total += count;
    if (TOKEN_EVENT_KEYS.includes(event)) totals[event] += count;
  });
  return totals;
}

function foldByEvent(groups, key) {
  const rows = new Map();
  groups.forEach((group) => {
    const id = group[key] ?? null;
    const row = rows.get(id) || { key: id, ...emptyCounts() };
    row.total += group.count;
    if (TOKEN_EVENT_KEYS.includes(group.event)) row[group.event] += group.count;
    rows.set(id, row);
  });
  return [...rows.values()].sort((a, b) => b.total - a.total);
}

function matches(filters) {
  return (group) =>
    (!filters.platform_name.length || filters.platform_name.includes(group.platform_name)) &&
    (!filters.protocol.length || filters.protocol.includes(group.protocol));
}

function foldLinked(groups, key) {
  const rows = new Map();
  groups.forEach((group) => {
    const id = group[key];
    const row = rows.get(id) || { key: id, total: 0, active: 0, idle: 0 };
    row.total += group.linked;
    row.active += group.active;
    row.idle += group.linked - group.active;
    rows.set(id, row);
  });
  return [...rows.values()].sort((a, b) => b.total - a.total);
}

export default function useTokenStats({ range, filters }) {
  const [state, setState] = useState({ loading: true, error: '', data: null });
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((key) => key + 1), []);
  const sinceMs = range.since.valueOf();
  const untilMs = range.until.valueOf();
  const filtersKey = JSON.stringify(filters);

  useEffect(() => {
    const controller = new AbortController();
    const config = { signal: controller.signal };
    const current = { ...filters, since: range.since, until: range.until };
    const previous = { ...filters, ...previousRange(range) };

    setState((prev) => ({ ...prev, loading: true, error: '' }));

    Promise.all([
      getTokenSummary({ groupBy: ['event'], filters: current }, config),
      getTokenSummary({ groupBy: ['event'], filters: previous }, config),
      getTokenSummary({ groupBy: ['platform_name', 'event'], filters: current }, config),
      getLinkedTokens({ activeSince: range.since }, config)
    ])
      .then(([totals, previousTotals, platforms, linked]) => {
        const linkedGroups = linked.groups.filter(matches(filters));
        setState({
          loading: false,
          error: '',
          data: {
            totals: countByEvent(totals.groups),
            previousTotals: countByEvent(previousTotals.groups),
            platforms: foldByEvent(platforms.groups, 'platform_name'),
            linked: {
              total: linkedGroups.reduce((sum, group) => sum + group.linked, 0),
              active: linkedGroups.reduce((sum, group) => sum + group.active, 0),
              platforms: foldLinked(linkedGroups, 'platform_name'),
              protocols: foldLinked(linkedGroups, 'protocol')
            },
            options: {
              platforms: [...new Set([...linked.groups.map((g) => g.platform_name), ...platforms.groups.map((g) => g.platform_name)])]
                .filter(Boolean)
                .sort(),
              protocols: [...new Set(linked.groups.map((g) => g.protocol))].filter(Boolean).sort()
            }
          }
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setState((prev) => ({ ...prev, loading: false, error: getErrorMessage(error, "We couldn't load token stats.") }));
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sinceMs, untilMs, filtersKey, reloadKey]);

  return { ...state, reload };
}

export function useTokenTrend({ range, filters, interval }) {
  const [state, setState] = useState({ loading: true, error: '', data: null });
  const sinceMs = range.since.valueOf();
  const untilMs = range.until.valueOf();
  const filtersKey = JSON.stringify(filters);

  useEffect(() => {
    const controller = new AbortController();
    setState((prev) => ({ ...prev, loading: true, error: '' }));
    getTokenSummary(
      { groupBy: ['event'], interval, filters: { ...filters, since: range.since, until: range.until } },
      { signal: controller.signal }
    )
      .then(({ groups }) =>
        setState({ loading: false, error: '', data: { interval, range: { since: range.since, until: range.until }, groups } })
      )
      .catch((error) => {
        if (controller.signal.aborted) return;
        setState((prev) => ({ ...prev, loading: false, error: getErrorMessage(error, "We couldn't load the chart.") }));
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sinceMs, untilMs, interval, filtersKey]);

  return state;
}
