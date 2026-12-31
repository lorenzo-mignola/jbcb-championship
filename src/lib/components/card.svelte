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
    `
      group flex items-center gap-4 surface-card p-6 text-surface-950-50
      transition-[border-color,box-shadow,background-color] duration-150
      md:min-h-30 md:gap-6
    `,
    disabled
      ? 'cursor-not-allowed opacity-50'
      : `
        border-surface-300-700
        hover:border-brand hover:no-underline hover:ring-1 hover:ring-brand
      `,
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
    <span
      aria-hidden='true'
      class={[
        `
          inline-flex size-14 shrink-0 items-center justify-center
          rounded-container border border-primary-200-800 bg-primary-50-950
          text-2xl text-brand-text transition-colors duration-150
        `,
        !disabled && `
          group-hover:border-brand group-hover:bg-brand group-hover:text-white
        `,
      ]}
    >
      {@render icon()}
    </span>
  {/if}

  <span class='flex min-w-0 flex-1 flex-col gap-1'>
    <span class='
      text-lg/snug font-bold tracking-tight
      md:text-xl/snug
    '>{text}</span>
    {#if description}
      <span class='text-base/snug text-muted'>{description}</span>
    {/if}
  </span>
</a>
