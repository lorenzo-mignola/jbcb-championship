<script lang='ts'>
  import type { EnrichedAccessAccount } from '#types/account.type';

  import type { ConfirmActionKind } from './admin-format';

  import ManagedAccountRow from './managed-account-row.svelte';

  interface Props {
    accounts: EnrichedAccessAccount[];
    activeAdminCount: number;
    busy: boolean;
    currentUserId: string;
    onApprove: (email: string) => void;
    onReenable: (email: string) => void;
    onRequestConfirm: (kind: ConfirmActionKind, account: EnrichedAccessAccount) => void;
  }

  const {
    accounts,
    activeAdminCount,
    busy,
    currentUserId,
    onApprove,
    onReenable,
    onRequestConfirm,
  }: Props = $props();

  function getLockReason(account: EnrichedAccessAccount): string | undefined {
    if (account.userId === currentUserId) {
      return 'Non puoi modificare o revocare il tuo stesso account';
    }
    if (account.role === 'admin' && activeAdminCount <= 1) {
      return 'Deve rimanere almeno un Administrator attivo';
    }
    return undefined;
  }

  const accountRows = $derived(
    accounts.map(account => ({
      account,
      lockReason: getLockReason(account),
    })),
  );
</script>

<section aria-labelledby='managed-heading' class='space-y-3'>
  <h2 id='managed-heading' class='section-heading'>Account gestiti</h2>
  {#if accountRows.length === 0}
    <p class='surface-card p-4 text-sm text-muted'>
      Nessun account registrato.
    </p>
  {:else}
    <ul class='space-y-3'>
      {#each accountRows as { account, lockReason } (account.email)}
        <ManagedAccountRow
          {account}
          {busy}
          isCurrentUser={account.userId === currentUserId}
          {lockReason}
          {onApprove}
          {onReenable}
          {onRequestConfirm}
        />
      {/each}
    </ul>
  {/if}
</section>
