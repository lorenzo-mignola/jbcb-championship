<script lang='ts'>
  import Edit from '~icons/fluent/edit-24-regular';

  import { judokaPointsState } from '#state/match/judoka-points-state.svelte';
  import { matchState } from '#state/match/match-state.svelte';

  import JudokaButtonEdit from './judoka-button-edit.svelte';
  import JudokaButton from './judoka-button.svelte';
  import JudokaNameAndPoints from './judoka-name-and-points.svelte';

  interface Props {
    type: 'white' | 'blue';
  }

  const { type }: Props = $props();
  const athlete = $derived(matchState.match?.[type]);

  const points = $derived(judokaPointsState[type]);
  const winner = $derived(matchState.match?.winner);
  const hasSingleWinner = $derived(winner === 'white' || winner === 'blue');
  const isWinner = $derived(winner === type);
  const isLoser = $derived(hasSingleWinner && winner !== type);

  let edit = $state(false);

  $effect(() => {
    if (athlete?.id) {
      edit = false;
    }
  });

  const toggleEdit = () => {
    edit = !edit;
  };

  $effect(() => {
    matchState.watchWinnerOrLoser(type);
  });

  const showEdit = $derived.by(() => {
    if (!athlete) {
      return false;
    }
    return points.ippon > 0 || points.wazari > 0 || points.yuko > 0 || athlete.shido > 0;
  });
</script>

<div
  class={[
    type === 'blue'
      ? 'judoka-blue-card'
      : 'judoka-white-card',
    {
      'local-loser': isLoser,
      'local-winner': isWinner,
    },
  ]}
  data-testid={`judoka-card-${athlete?.id ?? 'null'}`}
>
  <JudokaNameAndPoints {athlete} {points} />
  <hr />
  <div
    class='
      grid grid-cols-3 gap-2
      sm:flex sm:flex-wrap sm:items-center
    '
  >
    <div class='contents' data-testid='points-container'>
      {#if !edit}
        <JudokaButton end={Boolean(winner)} {type} />
      {:else}
        <JudokaButtonEdit {athlete} {toggleEdit} {type} />
      {/if}
    </div>

    {#if athlete && showEdit}
      <button
        aria-label='Modifica punteggi'
        aria-pressed={edit}
        class={[
          `
            btn min-w-0 btn-tatami px-2 text-inherit
            sm:ml-auto sm:w-11 sm:px-0
            md:min-h-12 md:w-12
          `,
          { active: edit },
        ]}
        data-testid='edit-point'
        title='Modifica punteggi'
        type='button'
        onclick={toggleEdit}
      >
        <Edit aria-hidden='true' />
      </button>
    {/if}
  </div>
</div>
