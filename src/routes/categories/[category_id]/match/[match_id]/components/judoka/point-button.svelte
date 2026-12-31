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
      local-point-btn btn min-w-0 gap-1 px-2 text-[0.8125rem] font-semibold
      text-inherit
      sm:gap-1.5 sm:px-3.5 sm:text-sm
      md:min-h-12 md:px-4 md:text-[0.9375rem]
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

<style lang='postcss'>
  .local-point-btn {
    border: 1px solid color-mix(in oklab, currentColor 32%, transparent);
    // background-color: transparent;
  }

  .local-point-btn:disabled {
    opacity: 0.35;
  }
</style>
