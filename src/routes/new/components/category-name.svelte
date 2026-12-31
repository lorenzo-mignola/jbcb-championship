<script lang='ts'>
  import { categoryNameState } from '#state/category-edit/category-name-state.svelte';
</script>

<label class='block space-y-2'>
  <span class='block section-heading'>Nome categoria</span>
  <input
    class='input'
    placeholder='Categoria'
    title='Nome categoria'
    type='text'
    bind:value={categoryNameState.name}
  />
  <span class='block text-xs text-muted'>Es. M U18 -60Kg</span>
</label>
