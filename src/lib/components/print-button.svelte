<script lang='ts'>
  import Printer from '~icons/fluent/print-24-regular';
</script>

<div class='print:hidden'>
  <button class='btn preset-filled-brand' type='button' onclick={() => window.print()}>
    <Printer aria-hidden='true' />
    <span>Stampa</span>
  </button>
</div>
