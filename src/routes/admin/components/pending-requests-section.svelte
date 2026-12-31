<script lang='ts'>
  import type { EnrichedAccessAccount } from '#types/account.type';

  import AccountAvatar from './account-avatar.svelte';
  import { formatAdminDate } from './admin-format';

  interface Props {
    accounts: EnrichedAccessAccount[];
    busy: boolean;
    onApprove: (email: string) => void;
    onReject: (account: EnrichedAccessAccount) => void;
  }

  const { accounts, busy, onApprove, onReject }: Props = $props();
</script>

<section aria-labelledby='pending-heading' class='space-y-3'>
  <h2 id='pending-heading' class='section-heading'>Richieste in attesa</h2>
  {#if accounts.length === 0}
    <p class='surface-card p-4 text-sm text-muted'>
      Nessuna richiesta in attesa di approvazione.
    </p>
  {:else}
    <ul class='space-y-3'>
      {#each accounts as account (account.email)}
        <li
          class='
            flex flex-wrap items-center justify-between gap-4 surface-card p-4
          '
        >
          <div class='flex min-w-0 items-center gap-3'>
            <AccountAvatar email={account.email} image={account.image} name={account.name} />
            <div class='min-w-0'>
              <p class='truncate font-semibold'>{account.name ?? account.email}</p>
              <p class='truncate text-sm text-muted'>{account.email}</p>
              <p class='text-xs text-muted'>
                Richiesta il
                <time datetime={account.createdAt}>{formatAdminDate(account.createdAt)}</time>
              </p>
            </div>
          </div>
          <div class='flex flex-wrap gap-2'>
            <button
              class='btn btn-sm preset-filled-success-500'
              disabled={busy}
              type='button'
              onclick={() => onApprove(account.email)}
            >
              Approva
            </button>
            <button
              class='btn btn-sm preset-outlined-error-500'
              disabled={busy}
              type='button'
              onclick={() => onReject(account)}
            >
              Rifiuta
            </button>
          </div>
        </li>
      {/each}
    </ul>
  {/if}
</section>
