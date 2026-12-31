<script lang='ts'>
  import { categoryNameState } from '#state/category-edit/category-name-state.svelte';
</script>

<label class='block space-y-1.5'>
  <span class='block section-heading'>Nome categoria</span>
  <input
    class='input w-full'
    placeholder='Categoria'
    title='Nome categoria'
    type='text'
    bind:value={categoryNameState.name}
  />
  <span class='block text-xs muted-text'>Es. M U18 -60Kg</span>
</label>
