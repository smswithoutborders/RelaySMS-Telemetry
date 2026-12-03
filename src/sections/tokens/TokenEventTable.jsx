import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import dayjs from 'dayjs';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

// project imports
import { getErrorMessage } from 'api/admin';
import { listTokenEvents } from 'api/publisher';
import ErrorDisplay from 'components/ErrorDisplay';
import Loader from 'components/Loader';
import PlatformLogo from 'components/PlatformLogo';
import { label } from 'utils/backendLabels';
import { tokenEventColors } from './tokenColors';

// ==============================|| TOKEN EVENTS ||============================== //

export default function TokenEventTable({ range, filters, pageSize = 50, preview = false }) {
  const theme = useTheme();
  const colors = tokenEventColors(theme);
  const [state, setState] = useState({ loading: true, error: '', page: null });
  const filtersKey = JSON.stringify({ ...filters, since: range.since.valueOf(), until: range.until.valueOf() });
  const [paging, setPaging] = useState({ filtersKey, cursor: null });
  const cursor = paging.filtersKey === filtersKey ? paging.cursor : null;
  const setCursor = (next) => setPaging({ filtersKey, cursor: next });

  useEffect(() => {
    const controller = new AbortController();
    setState((prev) => ({ ...prev, loading: true, error: '' }));
    listTokenEvents(
      { filters: { ...filters, since: range.since, until: range.until }, limit: pageSize, cursor },
      { signal: controller.signal }
    )
      .then((page) => setState({ loading: false, error: '', page }))
      .catch((error) => {
        if (controller.signal.aborted) return;
        setState((prev) => ({ ...prev, loading: false, error: getErrorMessage(error, "We couldn't load token events.") }));
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersKey, cursor, pageSize]);

  const { page, loading, error } = state;

  if (!page && loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <Loader size={40} fullScreen={false} />
      </Box>
    );
  }
  if (error && !page) return <ErrorDisplay message={error} />;

  return (
    <Box sx={{ opacity: loading ? 0.6 : 1, transition: 'opacity 0.2s' }}>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>When</TableCell>
              <TableCell>Event</TableCell>
              <TableCell>Platform</TableCell>
              <TableCell>Sign-in method</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {page.data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>
                  No token events in this period
                </TableCell>
              </TableRow>
            ) : (
              page.data.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell sx={{ whiteSpace: 'nowrap' }} title={dayjs(row.created_at).format('YYYY-MM-DD HH:mm:ss Z')}>
                    {dayjs(row.created_at).format('MMM D, YYYY HH:mm')}
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: colors[row.event] || 'text.disabled' }} />
                      {label.tokenEvent(row.event)}
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
                      <PlatformLogo name={row.platform_name} size={18} />
                      {label.platform(row.platform_name)}
                    </Stack>
                  </TableCell>
                  <TableCell>{label.tokenProtocol(row.protocol)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {!preview && (page.prevCursor || page.nextCursor) && (
        <Stack direction="row" sx={{ justifyContent: 'flex-end', alignItems: 'center', gap: 1, mt: 1.5 }}>
          {error && (
            <Typography variant="caption" color="error.dark" sx={{ mr: 'auto' }}>
              {error}
            </Typography>
          )}
          <Button size="small" disabled={!page.prevCursor || loading} onClick={() => setCursor(page.prevCursor)}>
            Newer
          </Button>
          <Button size="small" disabled={!page.nextCursor || loading} onClick={() => setCursor(page.nextCursor)}>
            Older
          </Button>
        </Stack>
      )}
    </Box>
  );
}

TokenEventTable.propTypes = {
  range: PropTypes.object.isRequired,
  filters: PropTypes.object.isRequired,
  pageSize: PropTypes.number,
  preview: PropTypes.bool
};
