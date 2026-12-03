import PropTypes from 'prop-types';

// project imports
import { listPublications } from 'api/publisher';
import ExportButton from 'components/ExportButton';

const COLUMNS = [
  'id',
  'created_at',
  'status',
  'platform_name',
  'protocol',
  'country_code',
  'failure_reason',
  'trace_id',
  'trace_url',
  'trace_logs_url'
];

// ==============================|| EXPORT PUBLICATIONS ||============================== //

export default function PublicationExportButton({ filters }) {
  return <ExportButton filters={filters} fetchPage={listPublications} name="publications" columns={COLUMNS} />;
}

PublicationExportButton.propTypes = { filters: PropTypes.object.isRequired };
