// ==============================|| TOKEN COLOURS ||============================== //

export const NEUTRAL = '#8c8c8c';

export function tokenEventColors(theme) {
  return { linked: theme.palette.success.main, revoked: theme.palette.rejected.main, expired: NEUTRAL };
}

export function tokenEventSegments(theme) {
  const colors = tokenEventColors(theme);
  return [
    { key: 'linked', label: 'Linked', color: colors.linked },
    { key: 'revoked', label: 'Revoked', color: colors.revoked },
    { key: 'expired', label: 'Expired', color: colors.expired }
  ];
}

export function activitySegments(theme) {
  return [
    { key: 'active', label: 'Used', color: theme.palette.primary.main },
    { key: 'idle', label: 'Not used', color: NEUTRAL }
  ];
}
