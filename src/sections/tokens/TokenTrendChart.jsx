import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { BarChart } from '@mui/x-charts/BarChart';

// project imports
import Loader from 'components/Loader';
import ErrorDisplay from 'components/ErrorDisplay';
import { TOKEN_EVENTS } from 'utils/backendLabels';
import { formatPeriod, listPeriods, periodKey, pickInterval } from 'utils/publications';
import { TOKEN_EVENT_KEYS, useTokenTrend } from './useTokenStats';
import { tokenEventColors } from './tokenColors';

const STEPS = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' }
];
const MAX_PERIODS = 200;
const HEIGHT = 300;

// ==============================|| TOKENS OVER TIME ||============================== //

export default function TokenTrendChart({ range, filters }) {
  const theme = useTheme();
  const [chosenStep, setChosenStep] = useState(null);
  const stepAllowed = (step) => {
    const count = listPeriods(range, step).length;
    return count >= 2 && count <= MAX_PERIODS;
  };
  const step = chosenStep && stepAllowed(chosenStep) ? chosenStep : pickInterval(range);
  const { data: trend, loading, error } = useTokenTrend({ range, filters, interval: step });

  const { labels, series, empty } = useMemo(() => {
    if (!trend) return { labels: [], series: [], empty: true };
    const periods = listPeriods(trend.range, trend.interval);
    const counts = new Map();
    trend.groups.forEach((group) => {
      const key = `${group.event}|${periodKey(group.period, trend.interval)}`;
      counts.set(key, (counts.get(key) || 0) + group.count);
    });
    const colors = tokenEventColors(theme);
    const list = TOKEN_EVENT_KEYS.map((event) => ({
      id: event,
      label: TOKEN_EVENTS[event],
      color: colors[event],
      stack: 'total',
      data: periods.map((period) => counts.get(`${event}|${period}`) || 0),
      valueFormatter: (value) => value?.toLocaleString()
    }));
    return {
      labels: periods.map((period) => formatPeriod(period, trend.interval)),
      series: list,
      empty: list.every((s) => s.data.every((value) => value === 0))
    };
  }, [trend, theme]);

  const axisText = { fontSize: 11, fill: theme.palette.text.secondary };

  return (
    <Box sx={{ opacity: loading && trend ? 0.6 : 1, transition: 'opacity 0.2s' }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 1.5, mb: 2 }}
      >
        <Stack direction="row" sx={{ gap: 2, flexWrap: 'wrap' }}>
          {series.map((s) => (
            <Stack key={s.id} direction="row" sx={{ alignItems: 'center', gap: 0.75 }}>
              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: s.color }} />
              <Typography variant="body2">{s.label}</Typography>
            </Stack>
          ))}
        </Stack>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={step}
          onChange={(event, value) => value && setChosenStep(value)}
          aria-label="Group by"
        >
          {STEPS.map((item) => (
            <ToggleButton key={item.value} value={item.value} disabled={!stepAllowed(item.value)}>
              {item.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>

      {!trend && loading ? (
        <Box sx={{ height: HEIGHT, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Loader size={40} fullScreen={false} />
        </Box>
      ) : error && !trend ? (
        <ErrorDisplay message={error} />
      ) : empty ? (
        <Box sx={{ height: HEIGHT, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Typography color="text.secondary">No tokens were linked, revoked or expired in this period</Typography>
        </Box>
      ) : (
        <BarChart
          height={HEIGHT}
          grid={{ horizontal: true }}
          hideLegend
          margin={{ top: 10, right: 10, bottom: 10, left: 10 }}
          xAxis={[{ data: labels, scaleType: 'band', tickLabelStyle: axisText, categoryGapRatio: 0.3 }]}
          yAxis={[{ tickLabelStyle: axisText, valueFormatter: (value) => value.toLocaleString() }]}
          series={series}
          slotProps={{ tooltip: { trigger: 'axis' } }}
          sx={{ '& .MuiChartsAxis-root line': { stroke: theme.palette.divider } }}
        />
      )}
    </Box>
  );
}

TokenTrendChart.propTypes = {
  range: PropTypes.object.isRequired,
  filters: PropTypes.object.isRequired
};
