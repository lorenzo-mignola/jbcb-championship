<script lang='ts'>
  import './layout.css';

  import { Toast } from '@skeletonlabs/skeleton-svelte';
  import { page } from '$app/state';
  import { pwaInfo } from 'virtual:pwa-info';

  import AppHeader from '#components/app-header.svelte';
  import { toaster } from '#state/utils/toaster-state';

  const { children, data } = $props();
  const webManifestLink = $derived(pwaInfo
    ? pwaInfo.webManifest.linkTag
    : '');

  const isViewRoute = $derived(page.url.pathname === '/view');
</script>

<svelte:head>
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- Vite PWA manifest link -->
  {@html webManifestLink}
</svelte:head>

{#if !isViewRoute}
  <AppHeader
    isAdmin={Boolean(data.isAdmin)}
    pendingAccountsCount={data.pendingAccountsCount ?? 0}
  />
{/if}

<main
  class={[
    isViewRoute
      ? 'w-full'
      : `
        mx-auto w-full max-w-7xl px-4 pt-4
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
