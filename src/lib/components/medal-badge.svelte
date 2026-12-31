<script lang='ts'>
  import type { MedalType } from '#types/category.type';

  interface Props {
    class?: string;
    label: string;
    medal: MedalType;
    testId?: string;
    title?: string;
  }

  const { class: className = '', label, medal, testId, title }: Props = $props();
</script>

<span
  class={[
    'local-medal-badge',
    {
      'local-medal-bronze': medal === 'bronze',
      'local-medal-gold': medal === 'gold',
      'local-medal-silver': medal === 'silver',
    },
    className,
  ]}
  data-testid={testId}
  {title}
>
  {label}
</span>

<style lang='postcss'>
  .local-medal-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    min-width: 2rem;
    padding: 0.2rem 0.55rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 700;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    border: 1px solid transparent;
  }

  .local-medal-gold {
    background-color: var(--medal-gold-bg);
    color: var(--medal-gold-fg);
    border-color: var(--medal-gold-border);
  }

  .local-medal-silver {
    background-color: var(--medal-silver-bg);
    color: var(--medal-silver-fg);
    border-color: var(--medal-silver-border);
  }

  .local-medal-bronze {
    background-color: var(--medal-bronze-bg);
    color: var(--medal-bronze-fg);
    border-color: var(--medal-bronze-border);
  }
</style>
