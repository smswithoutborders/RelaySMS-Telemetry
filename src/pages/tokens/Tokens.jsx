import { Link as RouterLink } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import MuiButton from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// antd
import { Button } from 'antd';

// project imports
import MainCard from 'components/MainCard';
import Loader from 'components/Loader';
import ErrorDisplay from 'components/ErrorDisplay';
import PlatformLogo from 'components/PlatformLogo';
import SummaryRow from 'components/cards/SummaryRow';
import AnalyticEcommerce from 'components/cards/statistics/AnalyticEcommerce';
import ChangeTile, { TileHelp, changeSteps, fmt } from 'components/cards/ChangeTile';
import { label } from 'utils/backendLabels';
import { previousRange, rangeLabel } from 'utils/publications';
import BreakdownList from 'sections/publications/BreakdownList';
import useTokenFilters from 'sections/tokens/useTokenFilters';
import useTokenStats from 'sections/tokens/useTokenStats';
import TokenFilters from 'sections/tokens/TokenFilters';
import TokenTrendChart from 'sections/tokens/TokenTrendChart';
import TokenEventTable from 'sections/tokens/TokenEventTable';
import TokenExportButton from 'sections/tokens/TokenExportButton';
import { activitySegments, tokenEventSegments } from 'sections/tokens/tokenColors';

// assets
import ArrowRightOutlined from '@ant-design/icons/ArrowRightOutlined';

const PREVIEW_ROWS = 8;
const SCROLL_LIST_SX = { maxHeight: 360, overflowY: 'auto', mx: -1, px: 1, scrollbarWidth: 'thin' };
const NO_OPTIONS = { platforms: [], protocols: [] };

// ==============================|| TOKENS OVERVIEW ||============================== //

export default function Tokens() {
  const theme = useTheme();
  const { value, setValue, toggle, reset, refresh, range, filters, search } = useTokenFilters();
  const logLink = `/tokens/log${search}`;
  const { data, loading, error, reload } = useTokenStats({ range, filters });
  const dim = { opacity: loading ? 0.6 : 1 };

  const before = previousRange(range);
  const previousLabel = `${before.since.format('MMM D')} – ${before.until.subtract(1, 'minute').format('MMM D')}`;
  const periodWords = rangeLabel(value.range, value.customRange).toLowerCase();
  const sinceWords = range.since.format('MMM D, YYYY');

  const totals = data?.totals;
  const previousTotals = data?.previousTotals;
  const linked = data?.linked;
  const activeShare = linked?.total ? (linked.active / linked.total) * 100 : null;
  const net = totals ? totals.linked - totals.revoked - totals.expired : 0;

  const platformRow = (row) => ({ ...row, label: label.platform(row.key), icon: <PlatformLogo size={24} name={row.key} /> });

  return (
    <Grid container rowSpacing={3} columnSpacing={2.75}>
      <Grid size={12}>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-start' }, gap: 1 }}>
          <Box>
            <Typography variant="h5">Token Overview</Typography>
            <Typography variant="body2" color="text.secondary">
              A token is saved when someone links an account, such as Gmail or Telegram, in the RelaySMS app, so RelaySMS can publish for
              them. Showing {periodWords}.
            </Typography>
          </Box>
          <Stack direction="row" sx={{ gap: 1, alignItems: 'flex-start', flexShrink: 0 }}>
            <MuiButton component={RouterLink} to={logLink} endIcon={<ArrowRightOutlined />}>
              Open token log
            </MuiButton>
            <TokenExportButton filters={{ ...filters, since: range.since, until: range.until }} />
          </Stack>
        </Stack>
      </Grid>

      <Grid size={12}>
        <TokenFilters
          value={value}
          options={data?.options || NO_OPTIONS}
          onChange={setValue}
          onReset={reset}
          busy={loading}
          onRefresh={() => {
            refresh();
            reload();
          }}
        />
      </Grid>

      {error && !data ? (
        <Grid size={12}>
          <MainCard>
            <ErrorDisplay message={error} onRetry={reload} />
          </MainCard>
        </Grid>
      ) : !data ? (
        <Grid size={12}>
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
            <Loader size={50} fullScreen={false} />
          </Box>
        </Grid>
      ) : (
        <>
          {error && (
            <Grid size={12}>
              <Alert severity="error" action={<Button onClick={reload}>Retry</Button>}>
                {error}
              </Alert>
            </Grid>
          )}

          <Grid size={12}>
            <SummaryRow columns={5} sx={dim}>
              <AnalyticEcommerce
                title="Total linked tokens"
                count={fmt(linked.total)}
                extra="Accounts linked"
                info={
                  <TileHelp what="Every token saved as of today, however long ago its account was linked. The date filter doesn't change this number; the platform and sign-in method filters do." />
                }
              />
              <AnalyticEcommerce
                title="In use"
                count={fmt(linked.active)}
                extra={activeShare === null ? 'No tokens yet' : `${activeShare.toFixed(1)}% used since ${range.since.format('MMM D')}`}
                info={
                  <TileHelp
                    what={`Of the total tokens, how many were used to publish since ${sinceWords}, the start of the selected dates.`}
                    steps={activeShare === null ? [] : [`${fmt(linked.active)} ÷ ${fmt(linked.total)} = ${activeShare.toFixed(1)}%`]}
                  />
                }
              />
              <ChangeTile
                title="New tokens"
                value={totals.linked}
                previous={previousTotals.linked}
                extra={`${net >= 0 ? '+' : '−'}${fmt(Math.abs(net))} overall, after removals`}
                info={
                  <TileHelp
                    what={`Accounts linked in the selected dates. Overall change is new − revoked − expired: ${fmt(totals.linked)} − ${fmt(totals.revoked)} − ${fmt(totals.expired)} = ${net >= 0 ? '' : '−'}${fmt(Math.abs(net))}.`}
                    steps={changeSteps(totals.linked, previousTotals.linked, previousLabel)}
                  />
                }
              />
              <ChangeTile
                title="Revoked"
                value={totals.revoked}
                previous={previousTotals.revoked}
                extra="Unlinked by the account owner"
                increaseIsBad
                info={
                  <TileHelp
                    what="Tokens removed in the selected dates because their owner unlinked the account in the app."
                    steps={changeSteps(totals.revoked, previousTotals.revoked, previousLabel)}
                  />
                }
              />
              <ChangeTile
                title="Expired"
                value={totals.expired}
                previous={previousTotals.expired}
                extra="Removed after going unused"
                increaseIsBad
                info={
                  <TileHelp
                    what="Tokens RelaySMS removed in the selected dates because they weren't used for too long."
                    steps={changeSteps(totals.expired, previousTotals.expired, previousLabel)}
                  />
                }
              />
            </SummaryRow>
          </Grid>

          <Grid size={12}>
            <MainCard
              title="Latest token activity"
              content={false}
              secondary={
                <MuiButton size="small" component={RouterLink} to={logLink} endIcon={<ArrowRightOutlined />}>
                  View all
                </MuiButton>
              }
            >
              <Stack sx={{ p: 1.5 }}>
                <TokenEventTable range={range} filters={filters} pageSize={PREVIEW_ROWS} preview />
              </Stack>
            </MainCard>
          </Grid>

          <Grid size={{ xs: 12, lg: 8 }}>
            <MainCard title="Token changes over time" sx={{ height: '100%', ...dim }}>
              <TokenTrendChart range={range} filters={filters} />
            </MainCard>
          </Grid>
          <Grid size={{ xs: 12, lg: 4 }}>
            <MainCard title="Sign-in methods" sx={{ height: '100%', ...dim }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                How people linked their accounts: by signing in to the platform, or with their phone number. Blue is the part used since{' '}
                {sinceWords}. Click one to filter.
              </Typography>
              <BreakdownList
                rows={linked.protocols.map((row) => ({ ...row, label: label.tokenProtocol(row.key) }))}
                segments={activitySegments(theme)}
                selectedKeys={filters.protocol}
                onSelect={toggle('protocol')}
                emptyText="No tokens are linked"
              />
            </MainCard>
          </Grid>

          <Grid size={{ xs: 12, lg: 6 }}>
            <MainCard title="Tokens per platform" sx={{ height: '100%', ...dim }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                All tokens saved today for each platform. Blue is the part used since {sinceWords}. Click one to filter.
              </Typography>
              <Box sx={SCROLL_LIST_SX}>
                <BreakdownList
                  rows={linked.platforms.map(platformRow)}
                  segments={activitySegments(theme)}
                  selectedKeys={filters.platform_name}
                  onSelect={toggle('platform_name')}
                  emptyText="No tokens are linked"
                />
              </Box>
            </MainCard>
          </Grid>
          <Grid size={{ xs: 12, lg: 6 }}>
            <MainCard title="Token changes per platform" sx={{ height: '100%', ...dim }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Tokens linked, revoked and expired for each platform in the selected dates. Green is linked, amber revoked, grey expired.
                Click one to filter.
              </Typography>
              <Box sx={SCROLL_LIST_SX}>
                <BreakdownList
                  rows={data.platforms.map(platformRow)}
                  segments={tokenEventSegments(theme)}
                  selectedKeys={filters.platform_name}
                  onSelect={toggle('platform_name')}
                  emptyText="No tokens were linked, revoked or expired in this period"
                />
              </Box>
            </MainCard>
          </Grid>
        </>
      )}
    </Grid>
  );
}
