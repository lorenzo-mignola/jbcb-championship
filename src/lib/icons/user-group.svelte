<script lang='ts'>
  interface Props {
    [key: string]: any;
  }

  const { ...props }: Props = $props();
</script>

<svg height='1em' viewBox='0 0 20 20' width='1em' xmlns='http://www.w3.org/2000/svg' {...props}
><circle cx='7' cy='6.5' fill='currentColor' r='3.5' /><path
  d='M1 16c0-3 2.5-5 6-5s6 2 6 5v2H1z'
  fill='currentColor'
/><circle cx='14' cy='7' fill='currentColor' r='2.5' /><path
  d='M13.5 11.2c2.5.4 4.5 2 4.5 4.8v2h-3.5v-2c0-1.9-.6-3.5-1.7-4.8z'
  fill='currentColor'
/></svg
>
