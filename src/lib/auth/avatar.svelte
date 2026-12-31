<script lang='ts'>
  import { Avatar, Dialog } from '@skeletonlabs/skeleton-svelte';
  import { refreshAll } from '$app/navigation';

  import { signOut, useSession } from '#auth/auth-client';
  import AppDialog from '#components/app-dialog.svelte';

  const session = useSession();
  const user = $derived($session.data?.user);
</script>

{#if user}
  <AppDialog title={`Ciao, ${user.name}`}>
    {#snippet trigger()}
      <Dialog.Trigger
        aria-label={`Account ${user.name}`}
        class='btn-icon btn-icon-sm rounded-full btn-ghost'
        title={user.name}
      >
        <Avatar class='size-7'>
          <Avatar.Image
            alt={user.name}
            src={user.image
              || `https://api.dicebear.com/10.x/blobs/svg?seed=${user.id}`}
            title={user.name}
          />
          <Avatar.Fallback>{user.name.substring(0, 1)}</Avatar.Fallback>
        </Avatar>
      </Dialog.Trigger>
    {/snippet}

    <Dialog.Description class='text-[0.9375rem] leading-relaxed'>
      Attualmente sei autenticato con l'email <strong>{user.email}</strong>.
    </Dialog.Description>

    {#snippet footer()}
      <button
        class='btn preset-outlined-surface-300-700'
        type='button'
        onclick={async () => {
          await signOut();
          await refreshAll();
        }}
      >
        Logout
      </button>
      <Dialog.CloseTrigger class='btn preset-filled-brand'>Chiudi</Dialog.CloseTrigger>
    {/snippet}
  </AppDialog>
{/if}
