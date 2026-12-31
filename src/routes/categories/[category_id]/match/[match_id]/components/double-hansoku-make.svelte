<script lang='ts'>
  import ShidoCard from '#components/shido-card.svelte';

  interface Props {
    applyDoubleHansokuMake: () => void;
  }

  const { applyDoubleHansokuMake }: Props = $props();
</script>

<button
  class='btn w-full gap-2 preset-outlined-error-500'
  type='button'
  onclick={applyDoubleHansokuMake}
>
  <span class='inline-flex items-center gap-0.5'>
    <ShidoCard testId={null} type='red' />
    <ShidoCard testId={null} type='red' />
  </span>
  <span>Double Hansoku-make (entrambi)</span>
</button>
