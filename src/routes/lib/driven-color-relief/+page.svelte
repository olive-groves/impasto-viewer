<script lang="ts">
  import COLORMAPS from "$lib/utils/colormaps";
  import { ColorScheme, ColorSchemeOverlay } from "$lib/layers/driven-color-relief.svelte";

  let colormapName = $state("viridis");
  let colormap = $derived(COLORMAPS[colormapName]);

  const scheme = new ColorScheme({
    // svelte-ignore state_referenced_locally
    colormap,
    min: 20,
    range: 400,
  });
  $effect(() => {scheme.colormap = colormap})

  let overlays = [
    new ColorSchemeOverlay(scheme),
    new ColorSchemeOverlay(scheme, {range: 300}),
    new ColorSchemeOverlay(scheme, {colormap: COLORMAPS["dimgray"]}),
  ]
</script>


<div style:overflow-y=auto>

  <div>
    <h2>Base</h2>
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
        <input type=range min=0 max=1000 bind:value={scheme.min} />
        {scheme.min}
      </label>
      <label style:display=flex>
        range
        <input type=range min=1 max=1000 bind:value={scheme.range} />
        {scheme.range} (max: {scheme.min + scheme.range})
      </label>
    </div>
  </div>

  <div style:display=flex>
    {#each overlays as overlay, i}
      <div>
        {i} overlay
        {#each overlay.effective.colorStops as {color, stop}}
          <div>
            {stop} {color}
          </div>
        {/each}
      </div>
    {/each}
  </div>

</div>
