<script lang='ts'>
  import Previous from '~icons/fluent/arrow-left-24-regular';
  import { resolve } from '$app/paths';

  import type { AccountStatus, EnrichedAccessAccount } from '#types/account.type';

  import type { ConfirmAction, ConfirmActionKind } from './components/admin-format';

  import { createAdminCommandRunner, createAdminHandlers } from './components/admin-commands';
  import {
    buildConfirmAction,

  } from './components/admin-format';
  import ConfirmActionDialog from './components/confirm-action-dialog.svelte';
  import ManagedAccountsSection from './components/managed-accounts-section.svelte';
  import PendingRequestsSection from './components/pending-requests-section.svelte';
  import PreauthorizeSection from './components/preauthorize-section.svelte';

  interface Props {
    data: {
      accounts: EnrichedAccessAccount[];
      currentUserId: string;
    };
  }

  const { data }: Props = $props();

  const MANAGED_STATUSES = new Set<AccountStatus>(['approved', 'rejected', 'revoked']);

  let busy = $state(false);
  let confirmAction = $state<ConfirmAction | null>(null);

  const runCommand = createAdminCommandRunner((value) => {
    busy = value;
  });
  const handlers = createAdminHandlers(runCommand);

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

  function requestConfirm(kind: ConfirmActionKind, account: EnrichedAccessAccount) {
    confirmAction = buildConfirmAction(kind, account);
  }

  async function executeConfirmedAction() {
    const action = confirmAction;
    if (!action) {
      return;
    }
    confirmAction = null;
    await handlers.executeConfirmed(action);
  }
</script>

<div class='mx-auto max-w-5xl space-y-8'>
  <nav aria-label='Navigazione'>
    <a class='back-link' href={resolve('/')}>
      <Previous aria-hidden='true' class='size-4' />
      <span>Home</span>
    </a>
  </nav>

  <header class='flex flex-wrap items-center justify-between gap-2'>
    <h1 class='page-title'>Gestione utenti</h1>
    {#if pendingAccounts.length > 0}
      <span class='pill preset-filled-warning-500 tabular-nums'>
        {pendingAccounts.length}
        {pendingAccounts.length === 1
          ? 'richiesta in attesa'
          : 'richieste in attesa'}
      </span>
    {/if}
  </header>

  <PendingRequestsSection
    accounts={pendingAccounts}
    {busy}
    onApprove={handlers.approve}
    onReject={account => requestConfirm('reject', account)}
  />

  <PreauthorizeSection
    accounts={preauthorizedAccounts}
    {busy}
    onCancel={handlers.cancelPreauth}
    onPreauthorize={handlers.preauthorize}
  />

  <ManagedAccountsSection
    accounts={managedAccounts}
    {activeAdminCount}
    {busy}
    currentUserId={data.currentUserId}
    onApprove={handlers.approve}
    onReenable={handlers.reenable}
    onRequestConfirm={requestConfirm}
  />
</div>

<ConfirmActionDialog
  action={confirmAction}
  {busy}
  onClose={() => (confirmAction = null)}
  onConfirm={executeConfirmedAction}
/>
