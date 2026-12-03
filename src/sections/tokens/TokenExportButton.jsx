import PropTypes from 'prop-types';

// project imports
import { listTokenEvents } from 'api/publisher';
import ExportButton from 'components/ExportButton';

const COLUMNS = ['id', 'created_at', 'event', 'platform_name', 'protocol'];

// ==============================|| EXPORT TOKEN EVENTS ||============================== //

export default function TokenExportButton({ filters }) {
  return <ExportButton filters={filters} fetchPage={listTokenEvents} name="token-events" columns={COLUMNS} />;
}

TokenExportButton.propTypes = { filters: PropTypes.object.isRequired };
