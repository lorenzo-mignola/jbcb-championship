<script lang='ts'>
  import { Slider } from '@skeletonlabs/skeleton-svelte';
  import Add from '~icons/fluent/add-24-regular';
  import Subtract from '~icons/fluent/subtract-24-regular';

  import { durationState } from '#state/category-edit/duration-state.svelte';
  import { formatTimeString } from '#utils/timer-utils';

  const step = 30 * 10;
  const min = 1 * 60 * 10;
  const max = 4 * 60 * 10;

  function add() {
    if (durationState.duration < max) {
      durationState.duration += step;
    }
  }

  function subtract() {
    if (durationState.duration > min) {
      durationState.duration -= step;
    }
  }
</script>

<div class='space-y-2'>
  <h2 class='section-heading'>Durata incontro</h2>
  <div class='flex items-center gap-3'>
    <Slider
      class='flex-1'
      {max}
      {min}
      {step}
      value={[durationState.duration]}
      onValueChange={event => (durationState.duration = event.value[0])}
    >
      <Slider.Control>
        <Slider.Track>
          <Slider.Range />
        </Slider.Track>
        <Slider.Thumb index={0}>
          <Slider.HiddenInput />
        </Slider.Thumb>
      </Slider.Control>
    </Slider>
    <span>
      <button
        aria-label='Riduci durata'
        class='btn-icon btn-icon-sm preset-outlined-surface-300-700'
        disabled={durationState.duration === min}
        type='button'
        onclick={subtract}
      >
        <Subtract aria-hidden='true' />
      </button>
    </span>
    <p
      class='
        rounded-base border border-surface-300-700 bg-subtle px-3 py-2 text-sm
        font-semibold tabular-nums
      '
    >
      {formatTimeString(durationState.duration)}
    </p>
    <span>
      <button
        aria-label='Aumenta durata'
        class='btn-icon btn-icon-sm preset-outlined-surface-300-700'
        disabled={durationState.duration === max}
        type='button'
        onclick={add}
      >
        <Add aria-hidden='true' />
      </button>
    </span>
  </div>
</div>
