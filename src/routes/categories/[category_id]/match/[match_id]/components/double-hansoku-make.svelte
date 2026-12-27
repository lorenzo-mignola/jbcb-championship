<script lang='ts'>
  interface Props {
    applyDoubleHansokuMake: () => void;
  }

  const { applyDoubleHansokuMake }: Props = $props();
</script>

<button
  class='
    btn w-full gap-1 preset-outlined
    hover:shadow-lg hover:brightness-100! hover:filter-none
  '
  type='button'
  onclick={applyDoubleHansokuMake}
>
  🟥🟥 Double Hansoku-make (entrambi)
</button>
