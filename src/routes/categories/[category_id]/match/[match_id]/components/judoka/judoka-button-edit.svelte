<script lang='ts'>
  import Subtract from '~icons/fluent/subtract-24-regular';

  import type { JudokaType, MatchJudoka } from '#types/match.type';

  import { matchState } from '#state/match/match-state.svelte';

  import PointButton from './point-button.svelte';

  interface Props {
    athlete: MatchJudoka | undefined;
    toggleEdit: () => void;
    type: JudokaType;
  }

  const { athlete, toggleEdit, type }: Props = $props();

  const removeIppon = () => {
    matchState.removeIppon(type);
    toggleEdit();
  };

  const removeWazari = () => {
    matchState.removeWazari(type);
    toggleEdit();
  };

  const removeYuko = () => {
    matchState.removeYuko(type);
    toggleEdit();
  };

  const removeShido = () => {
    matchState.removeShido(type);
    toggleEdit();
  };
</script>

{#if athlete?.ippon}
  <PointButton action={removeIppon} active>
    <Subtract aria-hidden='true' class='size-4' />
    <span>Ippon</span>
  </PointButton>
{/if}
{#if athlete?.wazari}
  <PointButton action={removeWazari} active>
    <Subtract aria-hidden='true' class='size-4' />
    <span>Waza-ari</span>
  </PointButton>
{/if}
{#if athlete?.yuko}
  <PointButton action={removeYuko} active>
    <Subtract aria-hidden='true' class='size-4' />
    <span>Yuko</span>
  </PointButton>
{/if}
{#if athlete?.shido}
  <PointButton action={removeShido} active>
    <Subtract aria-hidden='true' class='size-4' />
    <span>Shido</span>
  </PointButton>
{/if}
