<script lang='ts'>
  import { Listbox } from '@skeletonlabs/skeleton-svelte';

  import type { Judoka } from '#types/judoka.type';

  import Check from '#icons/check.svelte';
  import X from '#icons/x.svelte';

  interface Props {
    athlete: Judoka & { category: string };
  }

  const { athlete }: Props = $props();

  const hasWeightCheck = $derived(Boolean(athlete.weightOk));
</script>

<Listbox.Item class='ml-2 py-2' item={athlete}>
  <Listbox.ItemText>
    {#if hasWeightCheck}
      <Check class='text-green-600' />
    {/if}
    <div class='flex flex-col gap-1'>
      <span>{athlete.name}</span>
      <span class='text-xs italic'>{athlete.club}</span>
    </div>
  </Listbox.ItemText>
  <Listbox.ItemIndicator>
    {#if !hasWeightCheck}
      <button
        type='button'
        class='
          btn-icon
          hover:bg-red-800 hover:text-white
        '
      >
        <X />
      </button>
      <button
        type='button'
        class='
          btn-icon
          hover:bg-green-800 hover:text-white
        '
      >
        <Check />
      </button>
    {/if}
  </Listbox.ItemIndicator>
</Listbox.Item>
