<span aria-label='Caricamento' class='flex items-center justify-center' role='status'>
  <span class='local-loader'></span>
</span>

<style lang='postcss'>
  @reference "tailwindcss";
  @reference '@skeletonlabs/skeleton';

  .local-loader {
    width: 1.75rem;
    height: 1.75rem;
    border-width: 3px;
    border-style: solid;
    border-color: var(--border-control);
    border-bottom-color: var(--fg-primary);
    border-radius: 50%;
    display: inline-block;
    box-sizing: border-box;
    animation: rotation 1s linear infinite;
  }

  @keyframes rotation {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
</style>
