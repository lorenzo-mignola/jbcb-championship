<script lang='ts'>
  import NextMatchDrawer from './next-match-drawer.svelte';

  interface Props {
    categoryId: string;
  }

  const { categoryId }: Props = $props();
</script>

<footer class='flex justify-end'>
  <NextMatchDrawer {categoryId} />
</footer>
