<script lang='ts'>
  import type { EnrichedAccessAccount } from '#types/account.type';

  import { formatAdminDate } from './admin-format';

  interface Props {
    accounts: EnrichedAccessAccount[];
    busy: boolean;
    onCancel: (email: string) => void;
    onPreauthorize: (email: string) => Promise<boolean>;
  }

  const { accounts, busy, onCancel, onPreauthorize }: Props = $props();

  let preauthEmail = $state('');

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const trimmed = preauthEmail.trim();
    if (!trimmed) {
      return;
    }
    const succeeded = await onPreauthorize(trimmed);
    if (succeeded) {
      preauthEmail = '';
    }
  }
</script>

<section aria-labelledby='preauth-heading' class='space-y-3'>
  <h2 id='preauth-heading' class='section-heading'>Pre-autorizza email</h2>
  <div class='space-y-3 surface-card p-4'>
    <form class='flex flex-wrap gap-2' onsubmit={handleSubmit}>
      <label class='min-w-0 flex-1'>
        <span class='sr-only'>Email da pre-autorizzare</span>
        <input
          autocomplete='email'
          class='input'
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
    <p class='text-xs text-muted'>
      Gli utenti pre-autorizzati accedono inizialmente come <strong>Operator</strong>. La
      promozione ad <strong>Administrator</strong> è possibile solo dopo il primo accesso.
    </p>

    {#if accounts.length > 0}
      <ul class='
        divide-y divide-surface-200-800 border-t border-surface-200-800 pt-2
      '>
        {#each accounts as account (account.email)}
          <li class='flex flex-wrap items-center justify-between gap-2 py-3'>
            <div class='min-w-0'>
              <p class='truncate font-medium'>{account.email}</p>
              <p class='text-xs text-muted'>
                Pre-autorizzato il
                <time datetime={account.createdAt}>{formatAdminDate(account.createdAt)}</time>
                {#if account.reviewedByLabel}
                  da {account.reviewedByLabel}
                {/if}
              </p>
            </div>
            <button
              class='btn btn-sm preset-outlined-surface-300-700'
              disabled={busy}
              type='button'
              onclick={() => onCancel(account.email)}
            >
              Annulla
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</section>
