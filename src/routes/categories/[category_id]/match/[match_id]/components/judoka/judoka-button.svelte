<script lang='ts'>
  import IndexPointingUp from '~icons/fluent-emoji-high-contrast/index-pointing-up';
  import PalmDownHand from '~icons/fluent-emoji-high-contrast/palm-down-hand';
  import RaisedBackOfHand from '~icons/fluent-emoji-high-contrast/raised-back-of-hand';
  import RaisedHand from '~icons/fluent-emoji-high-contrast/raised-hand';

  import IpponShortcut from '#components/shortcuts/ippon-shortcut.svelte';
  import OsaekomiShortcut from '#components/shortcuts/osaekomi-shortcut.svelte';
  import ShidoShortcut from '#components/shortcuts/shido-shortcut.svelte';
  import WazariShortcut from '#components/shortcuts/wazari-shortcut.svelte';
  import YukoShortcut from '#components/shortcuts/yuko-shortcut.svelte';
  import { matchState } from '#state/match/match-state.svelte';
  import { osaekomiState } from '#state/match/osaekomi-state.svelte';
  import { timerState } from '#state/match/timer-state.svelte';
  import { getOpponentType } from '#utils/judoka-utils';

  import PointButton from './point-button.svelte';

  interface Props {
    end: boolean;
    type: 'white' | 'blue';
  }

  const { end, type }: Props = $props();

  const isOsaekomi = $derived(osaekomiState.type === type);
  const disableButton = $derived(end || getOpponentType(type) === osaekomiState.type);
  const disableOsaekomi = $derived(
    disableButton || (!timerState.isPlaying && !osaekomiState.isExtraTime),
  );

  const ippon = () => matchState.ippon(type);
  const wazari = () => matchState.wazari(type);
  const shido = () => matchState.shido(type);
  const yuko = () => matchState.yuko(type);
  const oasekomi = () => {
    if (osaekomiState.type) {
      osaekomiState.type = null;
      return;
    }
    osaekomiState.type = type;
  };
</script>

<PointButton action={ippon} disabled={disableButton}>
  <RaisedHand aria-hidden='true' class='
    size-4.5 shrink-0
    sm:size-5
  ' />
  <span>Ippon</span>
  {#snippet shortcut()}
    <IpponShortcut callback={ippon} disabled={disableButton} {type} />
  {/snippet}
</PointButton>

<PointButton action={wazari} disabled={disableButton}>
  <PalmDownHand aria-hidden='true' class='
    size-4.5 shrink-0
    sm:size-5
  ' />
  <span>Waza-ari</span>
  {#snippet shortcut()}
    <WazariShortcut callback={wazari} disabled={disableButton} {type} />
  {/snippet}
</PointButton>

<PointButton action={yuko} disabled={disableButton}>
  <PalmDownHand aria-hidden='true' class='
    size-4.5 shrink-0 rotate-45
    sm:size-5
  ' />
  <span>Yuko</span>
  {#snippet shortcut()}
    <YukoShortcut callback={yuko} disabled={disableButton} {type} />
  {/snippet}
</PointButton>

<PointButton action={shido} disabled={end}>
  <IndexPointingUp aria-hidden='true' class='
    size-4.5 shrink-0 rotate-270
    sm:size-5
  ' />
  <span>Shido</span>
  {#snippet shortcut()}
    <ShidoShortcut callback={shido} disabled={end} {type} />
  {/snippet}
</PointButton>

<PointButton action={oasekomi} active={isOsaekomi} disabled={disableOsaekomi}>
  <RaisedBackOfHand aria-hidden='true' class='
    size-4.5 shrink-0 rotate-180
    sm:size-5
  ' />
  <span>
    {isOsaekomi
      ? 'Toketa'
      : 'Osae-komi'}
  </span>
  {#snippet shortcut()}
    <OsaekomiShortcut callback={oasekomi} disabled={disableOsaekomi} {type} />
  {/snippet}
</PointButton>
