import type { EnrichedAccessAccount } from '#types/account.type';

export type ConfirmActionKind = 'demote' | 'promote' | 'reject' | 'revoke';

export interface ConfirmAction {
  confirmLabel: string;
  description: string;
  email: string;
  kind: ConfirmActionKind;
  title: string;
}

const dateFormatter = new Intl.DateTimeFormat('it-IT', {
  dateStyle: 'short',
  timeStyle: 'short',
});

export function formatAdminDate(iso: string | null): string {
  if (!iso) {
    return '—';
  }
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime())
    ? iso
    : dateFormatter.format(parsed);
}

export function getCommandErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === 'object') {
    const body = (err as { body?: { message?: string } }).body;
    if (body?.message) {
      return body.message;
    }
    if ('message' in err && typeof err.message === 'string' && err.message) {
      return err.message;
    }
  }
  return fallback;
}

export function buildConfirmAction(
  kind: ConfirmActionKind,
  account: EnrichedAccessAccount,
): ConfirmAction {
  if (kind === 'reject') {
    return {
      confirmLabel: 'Rifiuta richiesta',
      description: `Rifiutare la richiesta di ${account.email}? `
        + 'Tutte le sessioni attive verranno invalidate.',
      email: account.email,
      kind,
      title: 'Rifiutare la richiesta?',
    };
  }
  if (kind === 'revoke') {
    return {
      confirmLabel: 'Revoca accesso',
      description: `Revocare l'accesso a ${account.email}? `
        + 'L\'utente verrà disconnesso immediatamente.',
      email: account.email,
      kind,
      title: 'Revocare l\'accesso?',
    };
  }
  if (kind === 'promote') {
    return {
      confirmLabel: 'Promuovi ad Administrator',
      description: `Promuovere ${account.email} ad Administrator? `
        + 'Potrà approvare, revocare e gestire altri utenti.',
      email: account.email,
      kind,
      title: 'Promuovere ad Administrator?',
    };
  }
  return {
    confirmLabel: 'Declassa a Operator',
    description: `Rimuovere i privilegi di Administrator da ${account.email}?`,
    email: account.email,
    kind,
    title: 'Declassare a Operator?',
  };
}
