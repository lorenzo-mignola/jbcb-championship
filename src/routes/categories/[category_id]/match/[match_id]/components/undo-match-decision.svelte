<script lang='ts'>
  interface Props {
    clearDecision: () => void;
  }

  const { clearDecision }: Props = $props();
</script>

<div class='space-y-3'>
  <p class='text-sm'>
    È stata registrata una decisione di squalifica o ritiro per questo incontro.
  </p>
  <button
    class='
      btn w-full gap-1 preset-outlined
      hover:shadow-lg hover:brightness-100! hover:filter-none
    '
    data-testid='clear-match-decision'
    type='button'
    onclick={clearDecision}
  >
    Annulla decisione
  </button>
</div>
