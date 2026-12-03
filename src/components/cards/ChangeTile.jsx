import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

// project imports
import AnalyticEcommerce from 'components/cards/statistics/AnalyticEcommerce';
import { percentChange } from 'utils/publications';

// ==============================|| TOTAL WITH PERIOD-OVER-PERIOD CHANGE ||============================== //

export const fmt = (n) => n.toLocaleString();

// Tooltip body for a total: what it counts, then how its trend is worked out with the numbers on screen.
export function TileHelp({ what, steps }) {
  return (
    <Box sx={{ py: 0.5, maxWidth: 300 }}>
      <Typography variant="body2" sx={{ mb: steps?.length ? 1 : 0 }}>
        {what}
      </Typography>
      {steps?.map((step) => (
        <Typography key={step} variant="caption" sx={{ display: 'block', fontVariantNumeric: 'tabular-nums' }}>
          {step}
        </Typography>
      ))}
    </Box>
  );
}

TileHelp.propTypes = { what: PropTypes.string, steps: PropTypes.arrayOf(PropTypes.string) };

// How a count changed, in words, e.g. "1,200 now vs 1,000 before: up 20.0%".
export function changeSteps(value, previous, previousLabel) {
  if (!previous) return [`Nothing in ${previousLabel} to compare with.`];
  const change = ((value - previous) / previous) * 100;
  const direction = change > 0 ? 'up' : change < 0 ? 'down' : 'no change';
  return [
    `Now: ${fmt(value)}. Before (${previousLabel}): ${fmt(previous)}.`,
    `(${fmt(value)} − ${fmt(previous)}) ÷ ${fmt(previous)} = ${direction}${change ? ` ${Math.abs(change).toFixed(1)}%` : ''}`
  ];
}

export default function ChangeTile({ title, value, previous, extra, increaseIsBad = false, info }) {
  const change = percentChange(value, previous);
  const rounded = change === null ? null : Math.round(Math.abs(change) * 10) / 10;
  return (
    <AnalyticEcommerce
      title={title}
      count={value.toLocaleString()}
      percentage={rounded || null}
      isLoss={change !== null && (increaseIsBad ? change > 0 : change < 0)}
      extra={extra}
      info={info}
    />
  );
}

ChangeTile.propTypes = {
  title: PropTypes.string,
  value: PropTypes.number,
  previous: PropTypes.number,
  extra: PropTypes.string,
  increaseIsBad: PropTypes.bool,
  info: PropTypes.node
};
