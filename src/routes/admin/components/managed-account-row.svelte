<script lang='ts'>
  import type { AccountRole, AccountStatus, EnrichedAccessAccount } from '#types/account.type';

  import type { ConfirmActionKind } from './admin-format';

  import AccountAvatar from './account-avatar.svelte';
  import { formatAdminDate } from './admin-format';

  interface Props {
    account: EnrichedAccessAccount;
    busy: boolean;
    isCurrentUser: boolean;
    lockReason: string | undefined;
    onApprove: (email: string) => void;
    onReenable: (email: string) => void;
    onRequestConfirm: (kind: ConfirmActionKind, account: EnrichedAccessAccount) => void;
  }

  const {
    account,
    busy,
    isCurrentUser,
    lockReason,
    onApprove,
    onReenable,
    onRequestConfirm,
  }: Props = $props();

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
</script>

<li
  class='flex flex-wrap items-center justify-between gap-4 surface-card p-4'
>
  <div class='flex min-w-0 items-center gap-3'>
    <AccountAvatar email={account.email} image={account.image} name={account.name} />
    <div class='min-w-0 space-y-1'>
      <div class='flex flex-wrap items-center gap-2'>
        <span class='truncate font-semibold'>{account.name ?? account.email}</span>
        {#if isCurrentUser}
          <span class='pill-primary'>Tu</span>
        {/if}
        <span
          class={{
            'pill-neutral': account.status === 'rejected',
            'pill preset-filled-error-500': account.status === 'revoked',
            'pill preset-filled-success-500': account.status === 'approved',
          }}
        >
          {STATUS_LABELS[account.status]}
        </span>
        {#if account.status === 'approved'}
          <span
            class={[
              account.role === 'admin'
                ? 'pill preset-filled-surface-800-200'
                : 'pill-neutral',
            ]}
          >
            {ROLE_LABELS[account.role]}
          </span>
        {/if}
      </div>
      <p class='truncate text-sm text-muted'>{account.email}</p>
      {#if account.reviewedAt}
        <p class='text-xs text-muted'>
          Aggiornato il
          <time datetime={account.reviewedAt}>{formatAdminDate(account.reviewedAt)}</time>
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
          onclick={() => onRequestConfirm('promote', account)}
        >
          Promuovi ad Administrator
        </button>
      {:else}
        <button
          class='btn btn-sm preset-outlined-surface-300-700'
          disabled={busy || Boolean(lockReason)}
          title={lockReason}
          type='button'
          onclick={() => onRequestConfirm('demote', account)}
        >
          Declassa a Operator
        </button>
      {/if}
      <button
        class='btn btn-sm preset-outlined-error-500'
        disabled={busy || Boolean(lockReason)}
        title={lockReason}
        type='button'
        onclick={() => onRequestConfirm('revoke', account)}
      >
        Revoca
      </button>
    {:else if account.status === 'revoked'}
      <button
        class='btn btn-sm preset-filled-brand'
        disabled={busy}
        type='button'
        onclick={() => onReenable(account.email)}
      >
        Riabilita
      </button>
    {:else if account.status === 'rejected'}
      <button
        class='btn btn-sm preset-filled-success-500'
        disabled={busy}
        type='button'
        onclick={() => onApprove(account.email)}
      >
        Approva
      </button>
    {/if}
  </div>
</li>
