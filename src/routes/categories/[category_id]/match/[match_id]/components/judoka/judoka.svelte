<script lang='ts'>
  import Edit from '#icons/edit.svelte';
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

  let edit = $state(false);

  $effect(() => {
    // Reset edit mode when match or athlete changes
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
    'border-2',
    {
      'border-transparent': winner !== type,
      'judoka-blue-card': type === 'blue',
      'judoka-white-card': type === 'white',
      'local-winner': winner === type,
    },
  ]}
  data-testid={`judoka-card-${athlete?.id ?? 'null'}`}
>
  <JudokaNameAndPoints {athlete} points={points} />
  <hr class='hr' />
  <div class='flex items-center justify-between'>
    <div data-testId='points-container'>
      {#if !edit}
        <JudokaButton end={Boolean(winner)} {type} />
      {:else}
        <JudokaButtonEdit {athlete} {toggleEdit} {type} />
      {/if}
    </div>
    <div>
      {#if athlete}
        {#if showEdit}
          <button
            class={[
              `
                btn-icon text-inherit btn-icon-sm
                md:btn-icon
              `,
              {
                'active': edit,
                'preset-outlined-surface-500': !edit,
              },
            ]}
            data-testId='edit-point'
            type='button'
            onclick={toggleEdit}><Edit /></button
          >
        {/if}
      {/if}
    </div>
  </div>
</div>

<style lang='postcss'>
  @reference "tailwindcss";
  @reference '@skeletonlabs/skeleton';

  .local-winner {
    @apply border-yellow-300 shadow-lg shadow-yellow-300/50;
  }
</style>
