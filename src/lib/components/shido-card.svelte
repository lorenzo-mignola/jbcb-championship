<script lang='ts'>
  interface Props {
    class?: string;
    testId?: string | null;
    type: 'red' | 'yellow';
  }

  const { class: className = '', testId, type }: Props = $props();

  const resolvedTestId = $derived(
    testId === undefined
      ? (type === 'red'
        ? 'shido-red'
        : 'shido-yellow')
      : testId,
  );

  const label = $derived(type === 'red'
    ? 'Hansoku-make'
    : 'Shido');
</script>

<span
  aria-label={label}
  class={[
    'local-shido-card',
    type === 'red'
      ? 'local-shido-red'
      : 'local-shido-yellow',
    className,
  ]}
  data-testid={resolvedTestId ?? undefined}
  role='img'
></span>

<style lang='postcss'>
  .local-shido-card {
    display: inline-block;
    width: 0.65em;
    height: 0.92em;
    border-radius: 0.14em;
    vertical-align: -0.1em;
    flex-shrink: 0;
  }

  .local-shido-yellow {
    background-color: var(--color-warning-500);
    border: 1px solid oklch(58% 0.12 72deg);
  }

  .local-shido-red {
    background-color: var(--color-error-500);
    border: 1px solid oklch(38% 0.15 25deg);
  }
</style>
