export type AccessStatusKind = 'auth_error' | 'denied' | 'pending' | 'queue_full';

export function resolvePublicErrorKind(rawCode: string | null): AccessStatusKind | null {
  if (!rawCode) {
    return null;
  }

  switch (rawCode) {
    case 'ACCESS_DENIED':
    case 'access_denied':
      return 'denied';
    case 'PENDING_QUEUE_FULL':
    case 'queue_full':
      return 'queue_full';
    default:
      return 'auth_error';
  }
}
