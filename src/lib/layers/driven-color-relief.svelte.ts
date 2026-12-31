// Driven color relief layer for MapLibre GL
// Inputs:
// - colormap
// - lower / min
// - upper / max
// Output:
// - minimum effective maplibre color-relief layer properties (paint et al.)

// Reactive override for that driven layer
// Overrides of the color relief inputs:
// - colormap override (full raw object, not individual breakpoints...?)
// - lower / min
// - upper / max
// Output:
// - overridden minimum effective maplibre color-relief layer properties

// Instead of a nested rigamarol, define an interface for a colorscheme, then union with maplibre layer et al.

// FIXME: Stronger type for colormap and colorstop string; should be a CSS-valid color?
type Color = string;
type Stop = number;
type ColorStop = { color: Color, stop: Stop };

/** Parameters that describe an array of colorstops */

interface ColorSchemeConfig {
  colormap: Color[];
  min: Stop;
  max: Stop;
  // interpolation: "linear" / "discrete" / "continuous"
}
interface IColorScheme extends ColorSchemeConfig {
  readonly colorStops: ColorStop[];
}

// To achieve driving AND overrideability, use a readonly state config whose props can
// be set, and expose them via getters and setters for consumers
interface IOverlayable<TConfig> {
  readonly config: TConfig;
}
interface IOverlay<T extends IOverlayable<unknown>> {
  readonly overrides: Partial<T["config"]>;
  readonly effective: T;
}

export class ColorScheme implements IColorScheme, IOverlayable<ColorSchemeConfig> {
  readonly config: ColorSchemeConfig;

  constructor(config: ColorSchemeConfig) {
    this.config = $state(config);
  }

  get colormap() {
    return this.config.colormap;
  }
  set colormap(value) {
    this.config.colormap = value;
  }

  get min() {
    return this.config.min;
  }
  set min(value) {
    this.config.min = value;
  }

  get max() {
    return this.config.max;
  }
  set max(value) {
    this.config.max = value;
  }

  /** Linearly interpolate stops between min and max */
  colorStops = $derived.by(() => {
    // TODO: Consider implementing richer config for discrete colormaps, NaN cutoffs?
    const n = this.colormap.length;
    const slope = (this.max - this.min) / (n - 1);
    return this.colormap.map((color, i) => ({ color, stop: slope * i + this.min }));
  });
}

export class ColorSchemeOverlay implements IOverlay<ColorScheme> {
  readonly overrides;
  readonly effective;

  readonly #base;

  constructor(base: ColorScheme, overrides?: Partial<ColorScheme["config"]>) {
    this.#base = base;
    // I don't like that we know base.config is state here.
    this.effective = new ColorScheme($state.snapshot(base.config));
    this.overrides = $state(overrides ?? {});

    const bind = <K extends keyof ColorScheme["config"]>(key: K) => {
      $effect(() => {this.effective.config[key] = this.overrides[key] ?? this.#base.config[key]});
    };

    for (const k in base.config) {
      bind(k as keyof ColorScheme["config"]);
    }
  }
}

// MapLibre needs a flat array of colorstops that we'll handle later
