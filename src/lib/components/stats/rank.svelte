<script lang='ts'>
  import type { MedalType } from '#types/category.type';

  interface Props {
    club: string | undefined;
    medal: MedalType | null;
    name?: string | undefined;
    rank: number;
  }

  const { club, medal, name = '-', rank }: Props = $props();

  const rankIcon = $derived.by(() => {
    switch (medal) {
      case 'gold':
        return '🥇';
      case 'silver':
        return '🥈';
      case 'bronze':
        return '🥉';
      default:
        return `#${rank.toString()}`;
    }
  });
</script>

<span>{rankIcon}
  {name}
  {#if club}
    <span class='text-sm italic'>({club})</span>
  {/if}
</span>
