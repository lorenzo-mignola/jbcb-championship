<script lang='ts'>
  interface Props {
    clearDecision: () => void;
  }

  const { clearDecision }: Props = $props();
</script>

<div class='space-y-4'>
  <p class='text-sm text-muted'>
    È stata registrata una decisione di squalifica o ritiro per questo incontro.
  </p>
  <button
    class='btn w-full preset-outlined-surface-300-700'
    data-testid='clear-match-decision'
    type='button'
    onclick={clearDecision}
  >
    Annulla decisione
  </button>
</div>
