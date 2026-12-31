<script lang='ts'>
  import NextMatchDrawer from './next-match-drawer.svelte';

  interface Props {
    categoryId: string;
  }

  const { categoryId }: Props = $props();
</script>

<footer
  class='
    flex flex-wrap items-center justify-between gap-3
    md:ml-auto md:flex-nowrap
  '
>
  <div class='ml-auto shrink-0'>
    <NextMatchDrawer {categoryId} />
  </div>
</footer>
