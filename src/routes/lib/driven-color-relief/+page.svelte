<script lang="ts">
  import COLORMAPS from "$lib/utils/colormaps";
  import { ColorScheme } from "$lib/layers/driven-color-relief.svelte";

  let colormapName = $state("viridis");
  let colormap = $derived(COLORMAPS[colormapName]);

  const scheme = new ColorScheme({
    // svelte-ignore state_referenced_locally
    colormap,
    min: 20,
    max: 400,
  });
  $effect(() => {scheme.colormap = colormap})
</script>

<div
  style:overflow-y=auto
  >
  <div style:display=flex style:gap=1em>
    <label>
      colormap
      <select
        bind:value={colormapName}>
        {#each Object.keys(COLORMAPS) as name}
          <option value={name}>{name}</option>
        {/each}
      </select>
    </label>
    <label style:display=flex>
      min
      <input
        type=range
        min=0
        max=1000
        bind:value={
          () => scheme.min,
          (v) => {
            scheme.max = v + (scheme.max - scheme.min);
            scheme.min = v;
          }
        }
        />
      {scheme.min}
    </label>
    <label style:display=flex>
      range
      <input
        type=range
        min=1
        max=1000
        bind:value={
          () => (scheme.max - scheme.min),
          (v) => (scheme.max = scheme.min + v)
        }
        />
      {scheme.max - scheme.min} (max: {scheme.max})
    </label>
  </div>

  <div
    style:height={`${scheme.colorStops.at(0)?.stop ?? 0}px`}
    style:background={`oklch(from ${scheme.colorStops.at(0)?.color ?? "transparent"} calc(l * 0.7) c h)`}
    >
  </div>

  {#each scheme.colorStops as {color, stop}}
    <div
      style:background={color}
      style:border-top={`1px solid oklch(from ${color} calc(l + 0.1) c h)`}
      style:height={`${(scheme.max - scheme.min)/(scheme.colorStops.length - 1)}px`}
      style:overflow=hidden
      >
      {stop} {color}
    </div>
  {/each}
</div>


