import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';

// antd
import { Button, DatePicker, Select, Space } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';

// project imports
import MainCard from 'components/MainCard';
import PlatformLogo from 'components/PlatformLogo';
import { TOKEN_EVENTS, label } from 'utils/backendLabels';
import { RANGE_PRESETS } from 'utils/publications';

const withSelected = (list, selected) => [...new Set([...selected, ...list])];

// ==============================|| TOKEN FILTERS ||============================== //

export default function TokenFilters({ value, options, onChange, onReset, onRefresh, busy = false, showEvent = false }) {
  const multi = (key, placeholder, width) => ({
    mode: 'multiple',
    className: 'filter-multi',
    placeholder,
    value: value[key],
    onChange: (next) => onChange({ ...value, [key]: next ?? [] }),
    style: { width },
    allowClear: true,
    optionFilterProp: 'search'
  });

  return (
    <MainCard contentSX={{ p: 2, '&:last-child': { pb: 2 } }} sx={{ position: 'relative', overflow: 'hidden' }} aria-busy={busy}>
      {busy && <LinearProgress aria-label="Loading results" sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3 }} />}
      <Space wrap size="middle" align="start">
        <Select
          value={value.range}
          onChange={(range) => onChange({ ...value, range })}
          style={{ width: 170 }}
          options={[
            ...RANGE_PRESETS.map(({ key, label: text }) => ({ value: key, label: text })),
            { value: 'custom', label: 'Custom range' }
          ]}
        />
        {value.range === 'custom' && (
          <DatePicker.RangePicker
            value={value.customRange}
            onChange={(customRange) => onChange({ ...value, customRange })}
            disabledDate={(date) => date.isAfter(new Date())}
            allowClear={false}
          />
        )}
        {showEvent && (
          <Select
            {...multi('event', 'Event', 190)}
            options={Object.entries(TOKEN_EVENTS).map(([event, text]) => ({ value: event, search: text, label: text }))}
          />
        )}
        <Select
          {...multi('platform_name', 'Platform', 220)}
          options={withSelected(options.platforms, value.platform_name).map((name) => ({
            value: name,
            search: label.platform(name),
            label: (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PlatformLogo name={name} />
                <span>{label.platform(name)}</span>
              </Box>
            )
          }))}
        />
        <Select
          {...multi('protocol', 'Sign-in method', 220)}
          options={withSelected(options.protocols, value.protocol).map((name) => ({
            value: name,
            search: label.tokenProtocol(name),
            label: label.tokenProtocol(name)
          }))}
        />
        <Button type="text" icon={<ReloadOutlined />} onClick={onRefresh} title="Reload with the latest data">
          Refresh
        </Button>
        <Button type="link" onClick={onReset}>
          Reset filters
        </Button>
      </Space>
    </MainCard>
  );
}

TokenFilters.propTypes = {
  value: PropTypes.shape({
    range: PropTypes.string.isRequired,
    customRange: PropTypes.array,
    platform_name: PropTypes.arrayOf(PropTypes.string).isRequired,
    protocol: PropTypes.arrayOf(PropTypes.string).isRequired,
    event: PropTypes.arrayOf(PropTypes.string)
  }).isRequired,
  options: PropTypes.shape({ platforms: PropTypes.arrayOf(PropTypes.string), protocols: PropTypes.arrayOf(PropTypes.string) }).isRequired,
  onChange: PropTypes.func.isRequired,
  onReset: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired,
  busy: PropTypes.bool,
  showEvent: PropTypes.bool
};
