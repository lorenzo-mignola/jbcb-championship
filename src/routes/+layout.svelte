<script lang='ts'>
  import './layout.css';

  import { AppBar, Toast } from '@skeletonlabs/skeleton-svelte';
  import Reload from '~icons/ooui/reload';
  import UserGroup from '~icons/ooui/user-group-ltr';
  import { refreshAll } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { pwaInfo } from 'virtual:pwa-info';

  import Avatar from '#auth/avatar.svelte';
  import LightSwitch from '#components/light-switch.svelte';
  import { toaster } from '#state/utils/toaster-state';

  const { children, data } = $props();
  const webManifestLink = $derived(pwaInfo
    ? pwaInfo.webManifest.linkTag
    : '');

  const isViewRoute = $derived(page.url.pathname === '/view');
  const pendingAccountsCount = $derived(data.pendingAccountsCount ?? 0);
  const adminLabel = $derived(
    pendingAccountsCount > 0
      ? `Gestione utenti (${pendingAccountsCount} richieste in attesa)`
      : 'Gestione utenti',
  );
</script>

<svelte:head>
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- Vite PWA manifest link -->
  {@html webManifestLink}
</svelte:head>

{#if !isViewRoute}
  <AppBar
    class='
      sticky top-0 z-40 h-14 border-b border-surface-200-800 bg-(--bg-card) px-4
      py-0
      sm:px-6
      md:px-8
      print:hidden
    '
  >
    <AppBar.Toolbar class='
      mx-auto flex size-full max-w-5xl items-center justify-between gap-3
    '>
      <AppBar.Lead class='min-w-0'>
        <a
          class='
            inline-flex min-w-0 items-center gap-2.5 text-surface-950-50
            no-underline
            hover:no-underline
          '
          href={resolve('/')}
        >
          <img
            alt=''
            class='
              size-7 shrink-0 rounded-full
              md:size-8
              dark:ring-1 dark:ring-white/15
            '
            height='32'
            src='/android-chrome-192x192.png'
            width='32'
          />
          <span
            class='
              truncate text-lg/tight font-bold tracking-[-0.015em]
              md:text-xl
            '
          >
            JBCB Championship
          </span>
        </a>
      </AppBar.Lead>

      <AppBar.Trail class='flex shrink-0 items-center gap-1'>
        <Avatar />
        {#if data.isAdmin}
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
                  absolute -top-0.5 -right-0.5 flex min-w-4.5 items-center
                  justify-center rounded-full preset-filled-error-500 px-1
                  text-[0.6875rem]/4 font-bold tabular-nums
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
        <div class='ml-1 flex items-center'>
          <LightSwitch />
        </div>
      </AppBar.Trail>
    </AppBar.Toolbar>
  </AppBar>
{/if}

<main
  class={[
    isViewRoute
      ? 'w-full'
      : `
        mx-auto w-full max-w-5xl px-4 pt-4
        pb-[max(1.5rem,env(safe-area-inset-bottom))]
        sm:px-6
        md:px-8 md:pt-6
        print:max-w-none print:p-0
      `,
  ]}
>
  {@render children()}
</main>

<Toast.Group {toaster}>
  {#snippet children(toast)}
    <Toast class='shadow-lg' {toast}>
      <Toast.Message>
        <Toast.Title>{toast.title}</Toast.Title>
        <Toast.Description>{toast.description}</Toast.Description>
      </Toast.Message>
      <Toast.CloseTrigger />
    </Toast>
  {/snippet}
</Toast.Group>
