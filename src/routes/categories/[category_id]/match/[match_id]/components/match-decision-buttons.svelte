<script lang='ts'>
  import Alert from '~icons/ooui/alert';
  import LogOut from '~icons/ooui/log-out-ltr';

  import ShidoCard from '#components/shido-card.svelte';

  interface Props {
    applyDirectHansokuMake: (type: 'white' | 'blue', isExpulsion: boolean) => void;
    applyForfeit: (type: 'white' | 'blue') => void;
    name: string;
    type: 'white' | 'blue';
  }

  const { applyDirectHansokuMake, applyForfeit, name, type }: Props = $props();
</script>

<div
  class={[
    type === 'blue'
      ? 'judoka-blue-card'
      : 'judoka-white-card',
  ]}
>
  <p class='mb-3 text-base font-semibold'>{name}</p>
  <div class='flex flex-wrap gap-2'>
    <button
      class='local-decision-btn btn btn-sm gap-2 text-inherit'
      type='button'
      onclick={() => applyDirectHansokuMake(type, false)}
    >
      <ShidoCard testId={null} type='red' />
      <span>Hansoku-make</span>
    </button>
    <button
      class='local-decision-btn btn btn-sm gap-2 text-inherit'
      type='button'
      onclick={() => applyDirectHansokuMake(type, true)}
    >
      <Alert aria-hidden='true' class='size-4' />
      <span>Espulsione</span>
    </button>
    <button
      class='local-decision-btn btn btn-sm gap-2 text-inherit'
      type='button'
      onclick={() => applyForfeit(type)}
    >
      <LogOut aria-hidden='true' class='size-4' />
      <span>Assenza / Ritiro</span>
    </button>
  </div>
</div>

<style lang='postcss'>
  .local-decision-btn {
    border: 1px solid color-mix(in oklab, currentColor 35%, transparent);
    background-color: transparent;
  }
</style>
