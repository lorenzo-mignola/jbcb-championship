<script lang='ts'>
  import AthleteList from '#components/athlete-list/athlete-list.svelte';
  import Delete from '#icons/delete.svelte';
  import { athletesState } from '#state/category-edit/athletes-state.svelte';

  const iconAction = (id: string) => athletesState.removeAthlete(id);
</script>

<AthleteList
  athletes={athletesState.athletes}
  {iconAction}
  iconActionTitle='Elimina'
>
  {#snippet icon()}
    <Delete />
  {/snippet}
  {#snippet title()}
    Judoka
  {/snippet}
</AthleteList>
