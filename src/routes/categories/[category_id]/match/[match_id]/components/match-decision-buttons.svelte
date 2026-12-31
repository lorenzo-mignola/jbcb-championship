<script lang='ts'>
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
    'rounded-md p-4 shadow-md',
    {
      'judoka-blue': type === 'blue',
      'judoka-white': type === 'white',
    },
  ]}
>
  <p class='mb-3 text-lg font-semibold'>{name}</p>
  <div class='flex flex-wrap gap-2'>
    <button
      class='
        btn gap-1 preset-outlined border-gray-800!
        hover:shadow-lg hover:brightness-100! hover:filter-none
        dark:border-gray-800!
      '
      type='button'
      onclick={() => applyDirectHansokuMake(type, false)}
    >
      🟥 Hansoku-make
    </button>
    <button
      class='
        btn gap-1 preset-outlined border-gray-800!
        hover:shadow-lg hover:brightness-100! hover:filter-none
        dark:border-gray-800!
      '
      type='button'
      onclick={() => applyDirectHansokuMake(type, true)}
    >
      ⛔ Espulsione
    </button>
    <button
      class='
        btn gap-1 preset-outlined border-gray-800!
        hover:shadow-lg hover:brightness-100! hover:filter-none
        dark:border-gray-800!
      '
      type='button'
      onclick={() => applyForfeit(type)}
    >
      👋 Assenza / Ritiro
    </button>
  </div>
</div>
