<script lang='ts'>
  import { refreshAll } from '$app/navigation';

  import Check from '#icons/check.svelte';
  import X from '#icons/x.svelte';
  import { markWeightCheckedCommand } from '#remote/judoka.remote';
  import { toaster } from '#state/utils/toaster-state';

  interface Props {
    categoryId: string;
    judokaId: string;
    weightOk?: boolean;
  }

  const { categoryId, judokaId, weightOk }: Props = $props();

  let pending = $state(false);

  async function handleWeightCheck(event: MouseEvent, nextWeightOk: boolean) {
    event.stopPropagation();

    if (pending || weightOk === nextWeightOk) {
      return;
    }

    pending = true;
    try {
      await markWeightCheckedCommand({
        categoryId,
        judokaId,
        weightOk: nextWeightOk,
      });
      await refreshAll();
    } catch (error) {
      toaster.error({ title: 'Errore durante il salvataggio del controllo peso' });
      console.error(error);
    } finally {
      pending = false;
    }
  }
</script>

<div class='flex items-center gap-1'>
  <button
    aria-label='Peso non ok'
    aria-pressed={weightOk === false}
    class={[
      'btn-icon border-2 border-transparent text-gray-500 opacity-100!',
      {
        'bg-red-600 text-white': weightOk === false,
        'hover:border-red-600 hover:text-red-600': weightOk !== false,
      },
    ]}
    disabled={pending || weightOk === false}
    title='Peso non ok'
    type='button'
    onclick={e => handleWeightCheck(e, false)}
  >
    <X />
  </button>

  <button
    aria-label='Peso ok'
    aria-pressed={weightOk === true}
    class={[
      'btn-icon border-2 border-transparent text-gray-500 opacity-100!',
      {
        'bg-green-700 text-white': weightOk === true,
        'hover:border-green-700 hover:text-green-700': weightOk !== true,
      },
    ]}
    disabled={pending || weightOk === true}
    title='Peso ok'
    type='button'
    onclick={e => handleWeightCheck(e, true)}
  >
    <Check />
  </button>
</div>
