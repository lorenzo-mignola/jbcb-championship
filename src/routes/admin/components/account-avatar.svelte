<script lang='ts'>
  import { Avatar } from '@skeletonlabs/skeleton-svelte';

  interface Props {
    email: string;
    image: string | null;
    name: string | null;
  }

  const { email, image, name }: Props = $props();
  const displayName = $derived(name ?? email);
</script>

<Avatar class='size-10 shrink-0'>
  {#if image}
    <Avatar.Image alt={displayName} src={image} />
  {/if}
  <Avatar.Fallback>
    {displayName.substring(0, 1).toUpperCase()}
  </Avatar.Fallback>
</Avatar>
