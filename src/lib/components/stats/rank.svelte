<script lang='ts'>
  import type { MedalType } from '#types/category.type';

  import MedalBadge from '#components/medal-badge.svelte';

  interface Props {
    club: string | undefined;
    medal: MedalType | null;
    name?: string | undefined;
    rank: number;
  }

  const { club, medal, name = '-', rank }: Props = $props();

  const medalLabel = $derived.by(() => {
    switch (medal) {
      case 'gold':
        return '1°';
      case 'silver':
        return '2°';
      case 'bronze':
        return '3°';
      default:
        return '';
    }
  });
</script>

<span class='inline-flex min-w-0 items-center gap-2'>
  {#if medal}
    <MedalBadge label={medalLabel} {medal} />
  {:else}
    <span class='
      inline-block min-w-8 text-center text-sm font-semibold text-muted
      tabular-nums
    '>
      #{rank}
    </span>
  {/if}
  <span class='truncate font-medium'>{name}</span>
  {#if club}
    <span class='truncate text-sm text-muted'>({club})</span>
  {/if}
</span>
