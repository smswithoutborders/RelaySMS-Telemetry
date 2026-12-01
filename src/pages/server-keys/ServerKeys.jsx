import { useEffect, useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

// antd
import { Button, Input } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';

// project imports
import MainCard from 'components/MainCard';
import LoadingOverlay from 'components/LoadingOverlay';
import ErrorDisplay from 'components/ErrorDisplay';
import { getErrorMessage } from 'api/admin';
import { getServerKey, listServerKeys } from 'api/publisher';

// assets
import CopyOutlined from '@ant-design/icons/CopyOutlined';

// ==============================|| SERVER KEYS ||============================== //

export default function ServerKeys() {
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [searchError, setSearchError] = useState('');

  const reload = () => setReloadKey((key) => key + 1);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    const request =
      search === null
        ? listServerKeys({ signal: controller.signal })
        : getServerKey(search, { signal: controller.signal }).then(
            (key) => [key],
            (err) => {
              if (err.response?.status === 404) return [];
              throw err;
            }
          );
    request
      .then((data) => {
        setKeys(data);
        setLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(getErrorMessage(err, "We couldn't load the server keys."));
        setLoading(false);
      });
    return () => controller.abort();
  }, [reloadKey, search]);

  const runSearch = (text) => {
    const value = text.trim();
    if (!value) {
      setSearchError('');
      setSearch(null);
      return;
    }
    const id = Number(value);
    if (!/^\d+$/.test(value) || id > 255) {
      setSearchError('A key ID is a whole number from 0 to 255.');
      return;
    }
    setSearchError('');
    setSearch(id);
  };

  const copy = async (key) => {
    try {
      await navigator.clipboard.writeText(key.public_key);
      setNotice(`Key ${key.key_id} copied`);
    } catch {
      setNotice("Couldn't copy. Select the key and copy it by hand.");
    }
  };

  return (
    <Grid container rowSpacing={3} columnSpacing={2.75}>
      <Grid size={12}>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 1 }}>
          <Box>
            <Typography variant="h5">Server keys</Typography>
            <Typography variant="body2" color="text.secondary">
              Public keys RelaySMS apps use to encrypt messages to this Publisher
            </Typography>
          </Box>
          <Stack direction="row" sx={{ gap: 1, alignItems: 'flex-start' }}>
            <Stack sx={{ gap: 0.5 }}>
              <Input.Search
                placeholder="Find by key ID"
                aria-label="Find a server key by its ID"
                inputMode="numeric"
                allowClear
                value={searchText}
                onChange={(event) => {
                  setSearchText(event.target.value);
                  if (!event.target.value) runSearch('');
                }}
                onSearch={runSearch}
                status={searchError ? 'error' : undefined}
                style={{ width: 200 }}
              />
              {searchError && (
                <Typography variant="caption" color="error">
                  {searchError}
                </Typography>
              )}
            </Stack>
            <Button type="text" icon={<ReloadOutlined />} onClick={reload}>
              Refresh
            </Button>
          </Stack>
        </Stack>
      </Grid>

      <Grid size={12}>
        <MainCard content={false}>
          {error && !loading ? (
            <ErrorDisplay message={error} onRetry={reload} />
          ) : (
            <LoadingOverlay loading={loading} minHeight={200}>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ width: 100 }}>Key ID</TableCell>
                      <TableCell>Public key (X25519, base64url)</TableCell>
                      <TableCell sx={{ width: 56 }} />
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {!loading && keys.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3} sx={{ border: 0 }}>
                          <Typography color="text.secondary" align="center" sx={{ py: 6 }}>
                            {search === null ? 'This Publisher has no server keys' : `No key with ID ${search}`}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      keys.map((key) => (
                        <TableRow key={key.key_id} hover>
                          <TableCell>{key.key_id}</TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
                              {key.public_key}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Tooltip title="Copy key">
                              <IconButton size="small" aria-label={`Copy key ${key.key_id}`} onClick={() => copy(key)}>
                                <CopyOutlined />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </LoadingOverlay>
          )}
        </MainCard>
      </Grid>

      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={3000}
        onClose={() => setNotice('')}
        message={notice}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Grid>
  );
}
