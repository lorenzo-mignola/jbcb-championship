<script lang='ts'>
  import { athletesState } from '#state/category-edit/athletes-state.svelte';
  import { settingsState } from '#state/settings/settings-state.svelte';

  let name = $state('');
  let club = $state('');

  function handleEnter() {
    if (!name) {
      return;
    }
    athletesState.addAthlete({ club, name });
    name = '';
  }
</script>

<form
  class='space-y-4 surface-card p-4'
  onsubmit={(event) => {
    event.preventDefault();
    handleEnter();
  }}
>
  <h2 class='section-heading'>Aggiungi judoka</h2>

  <div class='
    grid grid-cols-1 gap-3
    sm:grid-cols-2
  '>
    <label class='block space-y-1'>
      <span class='block text-sm font-medium text-muted'>Nome judoka</span>
      <input class='input' placeholder='Nome' type='text' bind:value={name} />
    </label>
    <label class='block space-y-1'>
      <span class='block text-sm font-medium text-muted'>Club</span>
      <select class='select' bind:value={club}>
        <option disabled value=''>Seleziona club</option>
        {#each settingsState.clubs as clubOption (clubOption)}
          <option value={clubOption}>{clubOption}</option>
        {/each}
      </select>
    </label>
  </div>

  <footer class='flex justify-end'>
    <button class='btn preset-filled-brand' disabled={!name} type='submit'>Aggiungi</button>
  </footer>
</form>
