<script lang='ts'>
  import Check from '~icons/fluent/checkmark-24-regular';
  import Close from '~icons/fluent/dismiss-24-regular';
  import { refreshAll } from '$app/navigation';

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

<div class='flex items-center gap-2'>
  <button
    aria-label='Peso non ok'
    aria-pressed={weightOk === false}
    class={[
      'btn-icon',
      weightOk === false
        ? [
          'preset-filled-error-500',
          !pending && 'disabled:opacity-100',
        ]
        : `
          preset-outlined-surface-300-700
          hover:border-error-500 hover:text-error-600
          dark:hover:text-error-300
        `,
    ]}
    disabled={pending || weightOk === false}
    title='Peso non ok'
    type='button'
    onclick={event => handleWeightCheck(event, false)}
  >
    <Close aria-hidden='true' />
  </button>

  <button
    aria-label='Peso ok'
    aria-pressed={weightOk === true}
    class={[
      'btn-icon',
      weightOk === true
        ? [
          'preset-filled-success-500',
          !pending && 'disabled:opacity-100',
        ]
        : `
          preset-outlined-surface-300-700
          hover:border-success-500 hover:text-success-600
          dark:hover:text-success-300
        `,
    ]}
    disabled={pending || weightOk === true}
    title='Peso ok'
    type='button'
    onclick={event => handleWeightCheck(event, true)}
  >
    <Check aria-hidden='true' />
  </button>
</div>
