<script lang='ts'>
  import Login from '#auth/login.svelte';
</script>

<div class='mx-auto flex min-h-[70vh] max-w-sm items-center justify-center'>
  <div class='
    flex w-full flex-col items-center gap-6 surface-card p-8 text-center
  '>
    <img
      alt='JBCB Championship'
      class='
        size-20 rounded-full
        dark:ring-1 dark:ring-white/15
      '
      height='80'
      src='/android-chrome-192x192.png'
      width='80'
    />
    <div class='space-y-1.5'>
      <h1 class='page-title'>Accedi</h1>
      <p class='text-sm muted-text'>
        Autenticati con un account Google autorizzato per gestire il torneo.
      </p>
    </div>
    <div class='w-full'>
      <Login />
    </div>
  </div>
</div>
