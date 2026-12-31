<script lang='ts'>
  import { AppBar } from '@skeletonlabs/skeleton-svelte';
  import Reload from '~icons/fluent/arrow-clockwise-24-regular';
  import UserGroup from '~icons/fluent/people-24-regular';
  import { refreshAll } from '$app/navigation';
  import { resolve } from '$app/paths';

  import Avatar from '#auth/avatar.svelte';
  import LightSwitch from '#components/light-switch.svelte';

  interface Props {
    isAdmin: boolean;
    pendingAccountsCount: number;
  }

  const { isAdmin, pendingAccountsCount }: Props = $props();

  const adminLabel = $derived(
    pendingAccountsCount > 0
      ? `Gestione utenti (${pendingAccountsCount} richieste in attesa)`
      : 'Gestione utenti',
  );
</script>

<AppBar
  class='
    sticky top-0 z-40 h-16 border-b border-surface-200-800 bg-card px-4 py-0
    sm:px-6
    md:px-8
    print:hidden
  '
>
  <AppBar.Toolbar class='
    mx-auto flex size-full max-w-7xl items-center justify-between gap-2
    sm:gap-3
  '>
    <AppBar.Lead class='flex min-w-0 flex-1 items-center'>
      <a
        class='
          flex max-w-full min-w-0 items-center gap-2 text-surface-950-50
          hover:no-underline
          sm:gap-3
        '
        href={resolve('/')}
      >
        <img
          alt=''
          class='
            size-8 shrink-0 rounded-full
            md:size-10
            dark:ring-1 dark:ring-white/15
          '
          height='40'
          src='/android-chrome-192x192.png'
          width='40'
        />
        <span
          class='
            truncate text-base/tight font-bold tracking-tight
            sm:text-xl/tight
            md:text-2xl
          '
        >
          JBCB Championship
        </span>
      </a>
    </AppBar.Lead>

    <AppBar.Trail class='
      flex shrink-0 items-center gap-0
      sm:gap-1
    '>
      <Avatar />
      {#if isAdmin}
        <a
          aria-label={adminLabel}
          class='relative btn-icon btn-icon-sm btn-ghost'
          href={resolve('/admin')}
          title={adminLabel}
        >
          <UserGroup aria-hidden='true' />
          {#if pendingAccountsCount > 0}
            <span
              class='
                absolute top-0 right-0 flex min-w-4 items-center justify-center
                rounded-full preset-filled-error-500 px-1 text-xs/4 font-bold
                tabular-nums
              '
            >
              {pendingAccountsCount}
            </span>
          {/if}
        </a>
      {/if}
      <button
        aria-label='Aggiorna'
        class='btn-icon btn-icon-sm btn-ghost'
        title='Aggiorna'
        type='button'
        onclick={async (event) => {
          event.preventDefault();
          await refreshAll();
        }}
      >
        <Reload aria-hidden='true' />
      </button>
      <div class='flex items-center pl-1'>
        <LightSwitch />
      </div>
    </AppBar.Trail>
  </AppBar.Toolbar>
</AppBar>
