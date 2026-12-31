<script lang='ts'>
  import { Avatar, Dialog } from '@skeletonlabs/skeleton-svelte';
  import Previous from '~icons/ooui/previous-ltr';
  import { invalidateAll } from '$app/navigation';
  import { resolve } from '$app/paths';

  import type { AccountRole, AccountStatus, EnrichedAccessAccount } from '#types/account.type';

  import AppDialog from '#components/app-dialog.svelte';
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

  interface Props {
    data: {
      accounts: EnrichedAccessAccount[];
      currentUserId: string;
    };
  }

  interface ConfirmAction {
    confirmLabel: string;
    description: string;
    email: string;
    kind: 'demote' | 'promote' | 'reject' | 'revoke';
    title: string;
  }

  const { data }: Props = $props();

  const dateFormatter = new Intl.DateTimeFormat('it-IT', {
    dateStyle: 'short',
    timeStyle: 'short',
  });

  const STATUS_LABELS: Record<AccountStatus, string> = {
    approved: 'Attivo',
    pending: 'In attesa',
    preauthorized: 'Pre-autorizzato',
    rejected: 'Rifiutato',
    revoked: 'Revocato',
  };

  const ROLE_LABELS: Record<AccountRole, string> = {
    admin: 'Administrator',
    operator: 'Operator',
  };

  let preauthEmail = $state('');
  let busy = $state(false);
  let confirmAction = $state<ConfirmAction | null>(null);

  const MANAGED_STATUSES = new Set<AccountStatus>(['approved', 'rejected', 'revoked']);

  const pendingAccounts = $derived(
    data.accounts.filter(account => account.status === 'pending'),
  );
  const preauthorizedAccounts = $derived(
    data.accounts.filter(account => account.status === 'preauthorized'),
  );
  const managedAccounts = $derived(
    data.accounts.filter(account => MANAGED_STATUSES.has(account.status)),
  );
  const activeAdminCount = $derived(
    data.accounts.filter(
      account => account.status === 'approved' && account.role === 'admin',
    ).length,
  );

  function formatDate(iso: string | null): string {
    if (!iso) {
      return '—';
    }
    const parsed = new Date(iso);
    return Number.isNaN(parsed.getTime())
      ? iso
      : dateFormatter.format(parsed);
  }

  function getErrorMessage(err: unknown, fallback: string): string {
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

  function getLockReason(account: EnrichedAccessAccount): string | undefined {
    if (account.userId === data.currentUserId) {
      return 'Non puoi modificare o revocare il tuo stesso account';
    }
    if (account.role === 'admin' && activeAdminCount <= 1) {
      return 'Deve rimanere almeno un Administrator attivo';
    }
    return undefined;
  }

  async function runCommand(
    action: () => Promise<unknown>,
    successTitle: string,
    errorFallback: string,
  ) {
    busy = true;
    try {
      await action();
      await invalidateAll();
      toaster.success({ title: successTitle });
    } catch (err) {
      toaster.error({
        description: getErrorMessage(err, errorFallback),
        title: errorFallback,
      });
    } finally {
      busy = false;
    }
  }

  async function handlePreauthorize(event: SubmitEvent) {
    event.preventDefault();
    const trimmed = preauthEmail.trim();
    if (!trimmed) {
      return;
    }
    await runCommand(
      async () => {
        await preauthorizeEmailCommand({ email: trimmed });
        preauthEmail = '';
      },
      'Email pre-autorizzata come Operator',
      'Errore durante la pre-autorizzazione',
    );
  }

  async function handleApprove(email: string) {
    await runCommand(
      () => approveAccountCommand({ email }),
      'Account approvato come Operator',
      'Errore durante l\'approvazione',
    );
  }

  async function handleReenable(email: string) {
    await runCommand(
      () => reenableAccountCommand({ email }),
      'Account riabilitato come Operator',
      'Errore durante la riabilitazione',
    );
  }

  async function handleCancelPreauth(email: string) {
    await runCommand(
      () => cancelPreauthorizationCommand({ email }),
      'Pre-autorizzazione annullata',
      'Errore durante l\'annullamento',
    );
  }

  function requestConfirm(kind: ConfirmAction['kind'], account: EnrichedAccessAccount) {
    if (kind === 'reject') {
      confirmAction = {
        confirmLabel: 'Rifiuta richiesta',
        description: `Rifiutare la richiesta di ${account.email}? `
          + 'Tutte le sessioni attive verranno invalidate.',
        email: account.email,
        kind,
        title: 'Rifiutare la richiesta?',
      };
      return;
    }
    if (kind === 'revoke') {
      confirmAction = {
        confirmLabel: 'Revoca accesso',
        description: `Revocare l'accesso a ${account.email}? `
          + 'L\'utente verrà disconnesso immediatamente.',
        email: account.email,
        kind,
        title: 'Revocare l\'accesso?',
      };
      return;
    }
    if (kind === 'promote') {
      confirmAction = {
        confirmLabel: 'Promuovi ad Administrator',
        description: `Promuovere ${account.email} ad Administrator? `
          + 'Potrà approvare, revocare e gestire altri utenti.',
        email: account.email,
        kind,
        title: 'Promuovere ad Administrator?',
      };
      return;
    }
    confirmAction = {
      confirmLabel: 'Declassa a Operator',
      description: `Rimuovere i privilegi di Administrator da ${account.email}?`,
      email: account.email,
      kind,
      title: 'Declassare a Operator?',
    };
  }

  async function executeConfirmedAction() {
    const action = confirmAction;
    if (!action) {
      return;
    }
    confirmAction = null;

    if (action.kind === 'reject') {
      await runCommand(
        () => rejectAccountCommand({ email: action.email }),
        'Richiesta rifiutata',
        'Errore durante il rifiuto',
      );
      return;
    }
    if (action.kind === 'revoke') {
      await runCommand(
        () => revokeAccountCommand({ email: action.email }),
        'Accesso revocato',
        'Errore durante la revoca',
      );
      return;
    }
    if (action.kind === 'promote') {
      await runCommand(
        () => setAccountRoleCommand({ email: action.email, role: 'admin' }),
        'Account promosso ad Administrator',
        'Errore durante la promozione',
      );
      return;
    }
    await runCommand(
      () => setAccountRoleCommand({ email: action.email, role: 'operator' }),
      'Ruolo aggiornato a Operator',
      'Errore durante l\'aggiornamento del ruolo',
    );
  }
</script>

<div class='mx-auto max-w-3xl space-y-8'>
  <nav aria-label='Navigazione'>
    <a class='back-link' href={resolve('/')}>
      <Previous aria-hidden='true' class='size-3.5' />
      <span>Home</span>
    </a>
  </nav>

  <header class='flex flex-wrap items-center justify-between gap-2'>
    <h1 class='page-title'>Gestione utenti</h1>
    {#if pendingAccounts.length > 0}
      <span class='
        badge rounded-full preset-filled-warning-500 font-semibold tabular-nums
      '>
        {pendingAccounts.length}
        {pendingAccounts.length === 1
          ? 'richiesta in attesa'
          : 'richieste in attesa'}
      </span>
    {/if}
  </header>

  <section aria-labelledby='pending-heading' class='space-y-3'>
    <h2 id='pending-heading' class='section-heading'>Richieste in attesa</h2>
    {#if pendingAccounts.length === 0}
      <p class='surface-card p-4 text-sm muted-text'>
        Nessuna richiesta in attesa di approvazione.
      </p>
    {:else}
      <ul class='space-y-2.5'>
        {#each pendingAccounts as account (account.email)}
          <li
            class='
              flex flex-wrap items-center justify-between gap-4 surface-card p-4
            '
          >
            <div class='flex min-w-0 items-center gap-3'>
              <Avatar class='size-10 shrink-0'>
                {#if account.image}
                  <Avatar.Image alt={account.name ?? account.email} src={account.image} />
                {/if}
                <Avatar.Fallback>
                  {(account.name ?? account.email).substring(0, 1).toUpperCase()}
                </Avatar.Fallback>
              </Avatar>
              <div class='min-w-0'>
                <p class='truncate font-semibold'>{account.name ?? account.email}</p>
                <p class='truncate text-sm muted-text'>{account.email}</p>
                <p class='text-xs muted-text'>
                  Richiesta il
                  <time datetime={account.createdAt}>{formatDate(account.createdAt)}</time>
                </p>
              </div>
            </div>
            <div class='flex flex-wrap gap-2'>
              <button
                class='btn btn-sm preset-filled-success-500'
                disabled={busy}
                type='button'
                onclick={() => handleApprove(account.email)}
              >
                Approva
              </button>
              <button
                class='btn btn-sm preset-outlined-error-500'
                disabled={busy}
                type='button'
                onclick={() => requestConfirm('reject', account)}
              >
                Rifiuta
              </button>
            </div>
          </li>
        {/each}
      </ul>
    {/if}
  </section>

  <section aria-labelledby='preauth-heading' class='space-y-3'>
    <h2 id='preauth-heading' class='section-heading'>Pre-autorizza email</h2>
    <div class='space-y-3 surface-card p-5'>
      <form class='flex flex-wrap gap-2' onsubmit={handlePreauthorize}>
        <label class='min-w-0 flex-1'>
          <span class='sr-only'>Email da pre-autorizzare</span>
          <input
            autocomplete='email'
            class='input w-full'
            disabled={busy}
            placeholder='nome@esempio.com'
            required
            type='email'
            bind:value={preauthEmail}
          />
        </label>
        <button
          class='btn preset-filled-brand'
          disabled={busy || !preauthEmail.trim()}
          type='submit'
        >
          Pre-autorizza come Operator
        </button>
      </form>
      <p class='text-xs muted-text'>
        Gli utenti pre-autorizzati accedono inizialmente come <strong>Operator</strong>. La
        promozione ad <strong>Administrator</strong> è possibile solo dopo il primo accesso.
      </p>

      {#if preauthorizedAccounts.length > 0}
        <ul class='
          divide-y divide-surface-200-800 border-t border-surface-200-800 pt-2
        '>
          {#each preauthorizedAccounts as account (account.email)}
            <li class='
              flex flex-wrap items-center justify-between gap-2 py-2.5
            '>
              <div class='min-w-0'>
                <p class='truncate font-medium'>{account.email}</p>
                <p class='text-xs muted-text'>
                  Pre-autorizzato il
                  <time datetime={account.createdAt}>{formatDate(account.createdAt)}</time>
                  {#if account.reviewedByLabel}
                    da {account.reviewedByLabel}
                  {/if}
                </p>
              </div>
              <button
                class='btn btn-sm preset-outlined-surface-300-700'
                disabled={busy}
                type='button'
                onclick={() => handleCancelPreauth(account.email)}
              >
                Annulla
              </button>
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  </section>

  <section aria-labelledby='managed-heading' class='space-y-3'>
    <h2 id='managed-heading' class='section-heading'>Account gestiti</h2>
    {#if managedAccounts.length === 0}
      <p class='surface-card p-4 text-sm muted-text'>
        Nessun account registrato.
      </p>
    {:else}
      <ul class='space-y-2.5'>
        {#each managedAccounts as account (account.email)}
          <li
            class='
              flex flex-wrap items-center justify-between gap-4 surface-card p-4
            '
          >
            <div class='flex min-w-0 items-center gap-3'>
              <Avatar class='size-10 shrink-0'>
                {#if account.image}
                  <Avatar.Image alt={account.name ?? account.email} src={account.image} />
                {/if}
                <Avatar.Fallback>
                  {(account.name ?? account.email).substring(0, 1).toUpperCase()}
                </Avatar.Fallback>
              </Avatar>
              <div class='min-w-0 space-y-1'>
                <div class='flex flex-wrap items-center gap-1.5'>
                  <span class='truncate font-semibold'>{account.name ?? account.email}</span>
                  {#if account.userId === data.currentUserId}
                    <span class='pill-primary'>Tu</span>
                  {/if}
                  <span
                    class={{
                      'badge rounded-full preset-filled-error-500 text-xs font-semibold':
                        account.status === 'revoked',
                      'badge rounded-full preset-filled-success-500 text-xs font-semibold':
                        account.status === 'approved',
                      'pill-neutral': account.status === 'rejected',
                    }}
                  >
                    {STATUS_LABELS[account.status]}
                  </span>
                  {#if account.status === 'approved'}
                    <span
                      class={[
                        account.role === 'admin'
                          ? `
                            inline-flex items-center rounded-full bg-surface-800
                            px-2.5 py-0.5 text-xs font-semibold text-white
                            dark:bg-surface-200 dark:text-surface-950
                          `
                          : 'pill-neutral',
                      ]}
                    >
                      {ROLE_LABELS[account.role]}
                    </span>
                  {/if}
                </div>
                <p class='truncate text-sm muted-text'>{account.email}</p>
                {#if account.reviewedAt}
                  <p class='text-xs muted-text'>
                    Aggiornato il
                    <time datetime={account.reviewedAt}>{formatDate(account.reviewedAt)}</time>
                    {#if account.reviewedByLabel}
                      da {account.reviewedByLabel}
                    {/if}
                  </p>
                {/if}
              </div>
            </div>

            <div class='flex flex-wrap gap-2'>
              {#if account.status === 'approved'}
                {#if account.role === 'operator'}
                  <button
                    class='btn btn-sm preset-outlined-surface-300-700'
                    disabled={busy}
                    type='button'
                    onclick={() => requestConfirm('promote', account)}
                  >
                    Promuovi ad Administrator
                  </button>
                {:else}
                  <button
                    class='btn btn-sm preset-outlined-surface-300-700'
                    disabled={busy || Boolean(getLockReason(account))}
                    title={getLockReason(account)}
                    type='button'
                    onclick={() => requestConfirm('demote', account)}
                  >
                    Declassa a Operator
                  </button>
                {/if}
                <button
                  class='btn btn-sm preset-outlined-error-500'
                  disabled={busy || Boolean(getLockReason(account))}
                  title={getLockReason(account)}
                  type='button'
                  onclick={() => requestConfirm('revoke', account)}
                >
                  Revoca
                </button>
              {:else if account.status === 'revoked'}
                <button
                  class='btn btn-sm preset-filled-brand'
                  disabled={busy}
                  type='button'
                  onclick={() => handleReenable(account.email)}
                >
                  Riabilita
                </button>
              {:else if account.status === 'rejected'}
                <button
                  class='btn btn-sm preset-filled-success-500'
                  disabled={busy}
                  type='button'
                  onclick={() => handleApprove(account.email)}
                >
                  Approva
                </button>
              {/if}
            </div>
          </li>
        {/each}
      </ul>
    {/if}
  </section>
</div>

<AppDialog
  contentClass='max-w-md'
  open={confirmAction !== null}
  title={confirmAction?.title ?? ''}
  onOpenChange={(details) => {
    if (!details.open) {
      confirmAction = null;
    }
  }}
>
  <Dialog.Description class='text-[0.9375rem]'>
    {confirmAction?.description}
  </Dialog.Description>

  {#snippet footer()}
    <Dialog.CloseTrigger class='btn preset-outlined-surface-300-700'>Annulla</Dialog.CloseTrigger>
    <button
      class={[
        'btn',
        confirmAction?.kind === 'reject' || confirmAction?.kind === 'revoke'
          ? 'preset-filled-error-500'
          : 'preset-filled-brand',
      ]}
      disabled={busy}
      type='button'
      onclick={executeConfirmedAction}
    >
      {confirmAction?.confirmLabel}
    </button>
  {/snippet}
</AppDialog>
