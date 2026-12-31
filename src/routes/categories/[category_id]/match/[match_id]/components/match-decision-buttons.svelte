<script lang='ts'>
  import LogOut from '~icons/fluent/sign-out-24-regular';
  import Alert from '~icons/fluent/warning-24-regular';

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
  <p class='mb-3 font-semibold'>{name}</p>
  <div class='flex flex-wrap gap-2'>
    <button
      class='btn btn-sm gap-2 btn-tatami text-inherit'
      type='button'
      onclick={() => applyDirectHansokuMake(type, false)}
    >
      <ShidoCard testId={null} type='red' />
      <span>Hansoku-make</span>
    </button>
    <button
      class='btn btn-sm gap-2 btn-tatami text-inherit'
      type='button'
      onclick={() => applyDirectHansokuMake(type, true)}
    >
      <Alert aria-hidden='true' class='size-4' />
      <span>Espulsione</span>
    </button>
    <button
      class='btn btn-sm gap-2 btn-tatami text-inherit'
      type='button'
      onclick={() => applyForfeit(type)}
    >
      <LogOut aria-hidden='true' class='size-4' />
      <span>Assenza / Ritiro</span>
    </button>
  </div>
</div>
