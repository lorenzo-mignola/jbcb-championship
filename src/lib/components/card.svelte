<script lang='ts'>
  import type { Snippet } from 'svelte';

  import { resolve } from '$app/paths';

  interface Props {
    description?: string;
    disabled?: boolean;
    icon?: Snippet;
    link: string;
    text: string;
  }

  const {
    description,
    disabled = false,
    icon,
    link,
    text,
  }: Props = $props();
</script>

<a
  aria-disabled={disabled || undefined}
  class={[
    `local-action-card flex items-center gap-4 surface-card p-5 no-underline`,
    disabled
      ? 'local-disabled'
      : 'local-enabled',
  ]}
  href={!disabled
    ? link
    : resolve('/')}
  tabindex={disabled
    ? -1
    : undefined}
  onclick={(event) => {
    if (disabled) {
      event.preventDefault();
    }
  }}
>
  {#if icon}
    <span aria-hidden='true' class='local-card-icon'>
      {@render icon()}
    </span>
  {/if}
  <span class='flex min-w-0 flex-col gap-1'>
    <span class='text-base/snug font-semibold'>{text}</span>
    {#if description}
      <span class='text-sm/snug muted-text'>{description}</span>
    {/if}
  </span>
</a>

<style lang='postcss'>
  .local-action-card {
    color: var(--fg-primary);
    transition:
      border-color 150ms ease,
      background-color 150ms ease;
  }

  .local-enabled:hover {
    border-color: var(--brand-bg);
    text-decoration: none;
  }

  .local-disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  .local-card-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 3rem;
    height: 3rem;
    flex-shrink: 0;
    border-radius: var(--radius-base);
    background-color: var(--brand-tonal-bg);
    color: var(--brand-text);
    font-size: 1.25rem;
  }
</style>
