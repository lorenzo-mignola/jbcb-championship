import type { ShortcutParameter } from '@svelte-put/shortcut';
import type { Attachment } from 'svelte/attachments';

import { shortcut } from '@svelte-put/shortcut';
import { fromAction } from 'svelte/attachments';

// @svelte-put/shortcut types `node` as HTMLElement even though it attaches listeners to EventTarget
export function windowShortcut(getParam: () => ShortcutParameter): Attachment<Window> {
  return fromAction(
    (node: Window, param: ShortcutParameter) => shortcut(node as unknown as HTMLElement, param),
    getParam,
  );
}
