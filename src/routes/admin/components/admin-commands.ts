import { invalidateAll } from '$app/navigation';

import {
  approveAccountCommand,
  cancelPreauthorizationCommand,
  preauthorizeEmailCommand,
  reenableAccountCommand,
  rejectAccountCommand,
  revokeAccountCommand,
  setAccountRoleCommand,
} from '#remote/accounts.remote';
import { toaster } from '#state/utils/toaster-state';

import type { ConfirmAction } from './admin-format';

import { getCommandErrorMessage } from './admin-format';

export type CommandRunner = (
  action: () => Promise<unknown>,
  successTitle: string,
  errorFallback: string,
) => Promise<boolean>;

export function createAdminCommandRunner(setBusy: (busy: boolean) => void): CommandRunner {
  return async (action, successTitle, errorFallback) => {
    setBusy(true);
    try {
      await action();
      await invalidateAll();
      toaster.success({ title: successTitle });
      return true;
    } catch (err) {
      toaster.error({
        description: getCommandErrorMessage(err, errorFallback),
        title: errorFallback,
      });
      return false;
    } finally {
      setBusy(false);
    }
  };
}

export function createAdminHandlers(runCommand: CommandRunner) {
  return {
    approve: (email: string) => runCommand(
      () => approveAccountCommand({ email }),
      'Account approvato come Operator',
      'Errore durante l\'approvazione',
    ),
    cancelPreauth: (email: string) => runCommand(
      () => cancelPreauthorizationCommand({ email }),
      'Pre-autorizzazione annullata',
      'Errore durante l\'annullamento',
    ),
    executeConfirmed: (action: ConfirmAction) => {
      if (action.kind === 'reject') {
        return runCommand(
          () => rejectAccountCommand({ email: action.email }),
          'Richiesta rifiutata',
          'Errore durante il rifiuto',
        );
      }
      if (action.kind === 'revoke') {
        return runCommand(
          () => revokeAccountCommand({ email: action.email }),
          'Accesso revocato',
          'Errore durante la revoca',
        );
      }
      if (action.kind === 'promote') {
        return runCommand(
          () => setAccountRoleCommand({ email: action.email, role: 'admin' }),
          'Account promosso ad Administrator',
          'Errore durante la promozione',
        );
      }
      return runCommand(
        () => setAccountRoleCommand({ email: action.email, role: 'operator' }),
        'Ruolo aggiornato a Operator',
        'Errore durante l\'aggiornamento del ruolo',
      );
    },
    preauthorize: (email: string) => runCommand(
      () => preauthorizeEmailCommand({ email }),
      'Email pre-autorizzata come Operator',
      'Errore durante la pre-autorizzazione',
    ),
    reenable: (email: string) => runCommand(
      () => reenableAccountCommand({ email }),
      'Account riabilitato come Operator',
      'Errore durante la riabilitazione',
    ),
  };
}
