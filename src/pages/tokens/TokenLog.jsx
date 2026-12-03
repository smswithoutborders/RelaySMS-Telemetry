import { Link as RouterLink } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project imports
import MainCard from 'components/MainCard';
import { rangeLabel } from 'utils/publications';
import useTokenFilters from 'sections/tokens/useTokenFilters';
import useTokenStats from 'sections/tokens/useTokenStats';
import TokenFilters from 'sections/tokens/TokenFilters';
import TokenEventTable from 'sections/tokens/TokenEventTable';
import TokenExportButton from 'sections/tokens/TokenExportButton';

// assets
import ArrowLeftOutlined from '@ant-design/icons/ArrowLeftOutlined';

const NO_OPTIONS = { platforms: [], protocols: [] };

// ==============================|| TOKEN LOG ||============================== //

export default function TokenLog() {
  const { value, setValue, reset, refresh, range, filters, listFilters, search } = useTokenFilters();
  const { data, loading } = useTokenStats({ range, filters });
  const exportFilters = { ...listFilters, since: range.since, until: range.until };

  return (
    <Grid container rowSpacing={3} columnSpacing={2.75}>
      <Grid size={12}>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-start' }, gap: 1 }}>
          <Box>
            <Typography variant="h5">Token log</Typography>
            <Typography variant="body2" color="text.secondary">
              Every token linked, revoked or expired, newest first, {rangeLabel(value.range, value.customRange).toLowerCase()}
            </Typography>
          </Box>
          <Stack direction="row" sx={{ gap: 1, alignItems: 'flex-start' }}>
            <Button component={RouterLink} to={`/tokens${search}`} startIcon={<ArrowLeftOutlined />} color="secondary">
              Overview
            </Button>
            <TokenExportButton filters={exportFilters} />
          </Stack>
        </Stack>
      </Grid>

      <Grid size={12}>
        <TokenFilters
          value={value}
          options={data?.options || NO_OPTIONS}
          onChange={setValue}
          onReset={reset}
          onRefresh={refresh}
          busy={loading}
          showEvent
        />
      </Grid>

      <Grid size={12}>
        <MainCard content={false}>
          <Box sx={{ p: 1.5 }}>
            <TokenEventTable range={range} filters={listFilters} />
          </Box>
        </MainCard>
      </Grid>
    </Grid>
  );
}
