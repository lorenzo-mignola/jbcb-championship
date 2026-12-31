<script lang='ts'>
  import type { Snippet } from 'svelte';

  interface Props {
    action?: () => void;
    active?: boolean;
    children?: Snippet;
    disabled?: boolean;
    shortcut?: Snippet;
  }

  const {
    action,
    active = false,
    children,
    disabled = false,
    shortcut,
  }: Props = $props();
</script>

<button
  aria-pressed={active || undefined}
  class={[
    `
      btn min-w-0 gap-1 btn-tatami px-2 text-sm font-semibold text-inherit
      sm:gap-2 sm:px-3 sm:text-base
      md:min-h-12 md:px-4 md:text-lg
    `,
    { active },
  ]}
  {disabled}
  type='button'
  onclick={(event) => {
    event.currentTarget.blur();
    action?.();
  }}
>
  {@render children?.()}
</button>
{@render shortcut?.()}
