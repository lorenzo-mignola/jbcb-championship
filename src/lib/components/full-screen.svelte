<script lang='ts'>
  import EnterFullScreen from '~icons/fluent/full-screen-maximize-24-regular';

  let fullScreen = $state(false);

  const enterFullScreen = async () => {
    await document.documentElement.requestFullscreen();
    fullScreen = true;
  };
</script>

<svelte:document
  onfullscreenchange={() => {
    fullScreen = Boolean(document.fullscreenElement);
  }}
/>

{#if !fullScreen}
  <button
    aria-label='Schermo intero'
    class='local-fs-btn btn-icon shrink-0 btn-ghost'
    title='Schermo intero (Esc per uscire)'
    type='button'
    onclick={enterFullScreen}
  >
    <EnterFullScreen aria-hidden='true' class='size-5' />
  </button>
{/if}

<style>
  :global(:fullscreen) .local-fs-btn {
    display: none;
  }
</style>
