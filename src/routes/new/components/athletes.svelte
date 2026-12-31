<script lang='ts'>
  import Trash from '~icons/fluent/delete-24-regular';

  import AthleteList from '#components/athlete-list/athlete-list.svelte';
  import { athletesState } from '#state/category-edit/athletes-state.svelte';

  const iconAction = (id: string) => athletesState.removeAthlete(id);
</script>

<AthleteList
  athletes={athletesState.athletes}
  {iconAction}
  iconActionTitle='Elimina'
>
  {#snippet icon()}
    <Trash aria-hidden='true' />
  {/snippet}
  {#snippet title()}
    Judoka
  {/snippet}
</AthleteList>
