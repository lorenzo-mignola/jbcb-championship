<script lang='ts'>
  import type { ShortcutFunction } from './shortcut-function.type';

  import { getKey } from './get-key';
  import { runIfNotDisabled } from './run-if-not-disabled';
  import { windowShortcut } from './window-shortcut';

  interface Props {
    callback: ShortcutFunction;
    disabled?: boolean;
  }

  const { callback, disabled = false }: Props = $props();

  const key = getKey('play')();
</script>

<svelte:window
  {@attach windowShortcut(() => ({
    trigger: {
      callback: runIfNotDisabled(callback, disabled),
      key,
    },
  }))}
/>
