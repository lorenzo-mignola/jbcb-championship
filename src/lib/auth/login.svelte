<script lang='ts'>
  import GoogleIcon from '#icons/google-icon.svelte';

  import { signInWithGoogle } from './sign-in';
</script>

<button
  class='btn w-full preset-outlined-surface-300-700 font-medium'
  type='button'
  onclick={() => signInWithGoogle()}
>
  <GoogleIcon aria-hidden='true' class='size-5' />
  <span>Continua con Google</span>
</button>
