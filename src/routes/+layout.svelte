<script lang='ts'>
  import './layout.css';

  import { AppBar, Toast } from '@skeletonlabs/skeleton-svelte';
  import { refreshAll } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { pwaInfo } from 'virtual:pwa-info';

  import Avatar from '#auth/avatar.svelte';
  import LightSwitch from '#components/light-switch.svelte';
  import Reload from '#icons/reload.svelte';
  import UserGroup from '#icons/user-group.svelte';
  import { toaster } from '#state/utils/toaster-state';

  const { children, data } = $props();
  const webManifestLink = $derived(pwaInfo ? pwaInfo.webManifest.linkTag : '');

  const title = '🥋 JBCB Championship';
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

<AppBar class='
  sticky top-0 z-50 bg-surface-200-800 shadow-md
  print:hidden
'>
  <AppBar.Toolbar class='flex'>
    <AppBar.Lead>
      <a href={resolve('/')}><h1 class='
        text-xl font-bold
        md:text-3xl
      '>{title}</h1></a>
    </AppBar.Lead>
    <AppBar.Trail class='flex items-center gap-1'>
      <Avatar />
      {#if data.isAdmin}
        <a
          aria-label={adminLabel}
          class='
            relative btn-icon
            hover:preset-tonal-primary
          '
          href={resolve('/admin')}
          title={adminLabel}
        >
          <UserGroup />
          {#if pendingAccountsCount > 0}
            <span
              class='
                absolute -top-1 -right-1 flex min-w-5 items-center
                justify-center rounded-full preset-filled-warning-500 px-1
                text-xs font-bold
              '
            >
              {pendingAccountsCount}
            </span>
          {/if}
        </a>
      {/if}
      <button
        class='
          btn-icon
          hover:preset-tonal-primary
        '
        title='Aggiorna'
        type='button'
        onclick={async (event) => {
          event.preventDefault();
          await refreshAll();
        }}><Reload /></button
      >
      <LightSwitch />
    </AppBar.Trail>
  </AppBar.Toolbar>
</AppBar>

<div class='container mx-auto px-8 py-4'>
  {@render children()}

  <Toast.Group {toaster}>
    {#snippet children(toast)}
      <Toast {toast}>
        <Toast.Message>
          <Toast.Title>{toast.title}</Toast.Title>
          <Toast.Description>{toast.description}</Toast.Description>
        </Toast.Message>
        <Toast.CloseTrigger />
      </Toast>
    {/snippet}
  </Toast.Group>
</div>
