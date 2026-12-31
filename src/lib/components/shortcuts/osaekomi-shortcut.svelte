<script lang='ts'>
  import type { JudokaType } from '#types/match.type';

  import type { ShortcutFunction } from './shortcut-function.type';

  import { getKey } from './get-key';
  import { runIfNotDisabled } from './run-if-not-disabled';
  import { windowShortcut } from './window-shortcut';

  interface Props {
    callback: ShortcutFunction;
    disabled?: boolean;
    type: JudokaType;
  }

  const { callback, disabled = false, type }: Props = $props();

  const key = $derived(getKey('osaekomi')(type));
</script>

<svelte:window
  {@attach windowShortcut(() => ({
    trigger: {
      callback: runIfNotDisabled(callback, disabled),
      key,
    },
  }))}
/>
