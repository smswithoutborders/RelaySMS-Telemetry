import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';

// project imports
import { DEFAULT_RANGE, RANGE_PRESETS, resolveRange } from 'utils/publications';

// ==============================|| TOKEN FILTERS (URL) ||============================== //

const DIMENSIONS = { platform: 'platform_name', protocol: 'protocol', event: 'event' };
const RANGE_KEYS = [...RANGE_PRESETS.map((preset) => preset.key), 'custom'];
const DATE_FORMAT = 'YYYY-MM-DD';

function readFilters(params) {
  let range = params.get('range');
  if (!RANGE_KEYS.includes(range)) range = DEFAULT_RANGE;

  let customRange = null;
  if (range === 'custom') {
    const from = dayjs(params.get('from'));
    const to = dayjs(params.get('to'));
    if (from.isValid() && to.isValid() && !from.isAfter(to)) customRange = [from, to];
  }

  const value = { range, customRange };
  Object.entries(DIMENSIONS).forEach(([urlKey, name]) => {
    const list = (params.get(urlKey) || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    value[name] = [...new Set(list)];
  });
  return value;
}

function writeFilters(value) {
  const params = new URLSearchParams();
  if (value.range !== DEFAULT_RANGE) params.set('range', value.range);
  if (value.range === 'custom' && value.customRange?.[0] && value.customRange?.[1]) {
    params.set('from', value.customRange[0].format(DATE_FORMAT));
    params.set('to', value.customRange[1].format(DATE_FORMAT));
  }
  Object.entries(DIMENSIONS).forEach(([urlKey, name]) => {
    if (value[name]?.length) params.set(urlKey, value[name].join(','));
  });
  return params;
}

export default function useTokenFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [refreshKey, setRefreshKey] = useState(0);
  const query = searchParams.toString();

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(() => readFilters(searchParams), [query]);

  const setValue = useCallback((next) => setSearchParams(writeFilters(next), { replace: true }), [setSearchParams]);
  const reset = useCallback(() => setSearchParams(new URLSearchParams(), { replace: true }), [setSearchParams]);
  const toggle = useCallback(
    (name) => (item) => {
      if (item === null || item === undefined) return;
      const list = value[name];
      setValue({ ...value, [name]: list.includes(item) ? list.filter((other) => other !== item) : [...list, item] });
    },
    [value, setValue]
  );

  const range = useMemo(
    () => resolveRange(value.range, value.customRange),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [value.range, value.customRange?.[0]?.valueOf(), value.customRange?.[1]?.valueOf(), refreshKey]
  );

  const filters = useMemo(() => ({ platform_name: value.platform_name, protocol: value.protocol }), [value.platform_name, value.protocol]);
  const listFilters = useMemo(() => ({ ...filters, event: value.event }), [filters, value.event]);

  return {
    value,
    setValue,
    toggle,
    reset,
    refresh: () => setRefreshKey((key) => key + 1),
    range,
    filters,
    listFilters,
    search: query ? `?${query}` : ''
  };
}
