import COLORMAPS from "$lib/utils/colormaps";

export default class ColorRelief {
	colormap = $state();
	opacity = $state();
	colorReliefLayerVisibility = $state("visible");
	colormapArray = $derived(COLORMAPS[this.colormap]);

	setBreakpoints = $state({
		low: 20,
		high: 60,
		min: 0,  // FIXME: Deprecate?
		max: 100,  // FIXME: Deprecate?
		step: 5,  // FIXME: Deprecate?
	});

	#colorReliefColorLayerBreakpoints = $derived.by(() => {
		let layerBreakpoints = [];
		const n = this.colormapArray.length,
					low = this.setBreakpoints.low,
					high = this.setBreakpoints.high,
					slope = (high - low) / (n - 1);
		for (let i = 0; i < n; i++) {
			const breakpoint = slope * i + low;
			layerBreakpoints.push(breakpoint, this.colormapArray.at(i));
		}
		return layerBreakpoints;
	});

	#colorReliefColorLayer = $derived([
		"interpolate-hcl",
		["linear"],
		["elevation"]
	].concat(this.#colorReliefColorLayerBreakpoints));

	paint = $derived({
		'resampling': 'nearest',  // TODO: This is not this layer's concern...?
		"color-relief-opacity": this.opacity,
		"color-relief-color": this.#colorReliefColorLayer,
	});

	layout = $derived({
		"visibility": this.colorReliefLayerVisibility,  // layout, not paint
	})

	constructor(colormap = 'cividis', opacity = 1.0) {
		this.colormap = colormap;
		this.opacity = opacity;
	}
}
