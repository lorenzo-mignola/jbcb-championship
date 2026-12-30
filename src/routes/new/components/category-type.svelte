<script lang='ts'>
  import { athletesState } from '#state/category-edit/athletes-state.svelte';
  import { categoryTypeState } from '#state/category-edit/category-type-state.svelte';
  import { hasEnoughJudoka } from '#types/category-rules';

  import CategoryTypeButton from './category-type-button.svelte';

  const athletesCount = $derived(athletesState.athletes.length);

  $effect(() => {
    if (categoryTypeState.type && !hasEnoughJudoka(categoryTypeState.type, athletesCount)) {
      categoryTypeState.type = null;
    }
  });
</script>

<div>
  <h2 class='h4'>Tipo di categoria</h2>
  <div class='mt-3 flex w-full rounded-lg preset-filled'>
    <CategoryTypeButton disabled={!hasEnoughJudoka('pool', athletesCount)} value='pool' />
    <CategoryTypeButton
      disabled={!hasEnoughJudoka('double_pool', athletesCount)}
      value='double_pool'
    />
    <CategoryTypeButton disabled={!hasEnoughJudoka('brackets', athletesCount)} value='brackets' />
  </div>
</div>
