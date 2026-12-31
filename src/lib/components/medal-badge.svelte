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

  const MEDAL_CLASSES: Record<MedalType, string> = {
    bronze: 'border-medal-bronze-border bg-medal-bronze-bg text-medal-bronze-fg',
    gold: 'border-medal-gold-border bg-medal-gold-bg text-medal-gold-fg',
    silver: 'border-medal-silver-border bg-medal-silver-bg text-medal-silver-fg',
  };
</script>

<span
  class={[
    'pill min-w-9 border font-bold tabular-nums',
    MEDAL_CLASSES[medal],
    className,
  ]}
  data-testid={testId}
  {title}
>
  {label}
</span>
