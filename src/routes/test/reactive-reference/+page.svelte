<script lang="ts">

  interface ExistingObjectSpec {
    // What is normally a prop that can be written and read becomes an output/derived
    // This simulates a MapLibre layer spec property becoming readonly
    becomesDerived: number,
    remainsDriven?: number,
  }

  // Set of properties that result in derived read-onlys
  interface ExampleInterface {
    a: number;

    readonly aString: string;

    partiallyDerivedObject: {readonly aSquared: number, readonly aHalf: number, optionalZ?: string};
    existingObjectSpec:  {
      readonly becomesDerived: number,
    } & ExistingObjectSpec
  }

  class Example implements ExampleInterface {
    // Use inputs, setters, and getters so that 'this.a' can be overridden via effect
    // in override subclasses.
    private inputs = $state({
      a: 1,
    })

    get a() {
      return this.inputs.a
    }

    set a(value) {
      this.inputs.a = value;
    }

    aString = $derived(`a is ${this.a}`);

    partiallyDerivedObject = $state({
      aSquared: this.a ** 2,
      aHalf: this.a / 2,
    });
    existingObjectSpec = $state({
      becomesDerived: this.a + 1,
    });

    constructor() {
      // Discrete nested properties of a reactive object driven by reactive properties
      $effect(() => {
        this.partiallyDerivedObject.aSquared = this.a ** 2;
      })
      $effect(() => {
        this.partiallyDerivedObject.aHalf = this.a / 2;
      })

      $effect(() => {
        this.existingObjectSpec.becomesDerived = this.a + 1;
      })
    }
  }

  class ExampleOverrideOrchestrator {
    private base: Example;
    override: Example;

    // You can't blanket assign overrides because it is initialized as state
    readonly overrides: Partial<ExampleInterface>

    constructor(base: Example, initialOverrides?: Partial<ExampleInterface>) {
      this.base = base;
      this.override = new Example();
      this.overrides = $state(initialOverrides ?? {});
      if (initialOverrides?.a != null)
        this.override.a = initialOverrides?.a;
      $effect(() => {this.override.a = this.overrides?.a ?? this.base.a})
    }
  }
  class ExampleOverrider extends Example {
    readonly base: ExampleInterface;
    readonly overridden: Partial<ExampleInterface>;

    // Fragile! Someone might call this.a = X and expect the "X" to set to the override;
    // we need to enforce they instead call this.overridden.a = X. How? Hmm...
    constructor(base: Example, initialOverride?: Partial<ExampleInterface>) {
      super();
      this.base = base;
      this.overridden = $state(initialOverride ?? {});
      // Generic to any non-readonly attributes of base?
      $effect(() => {this.a = this.overridden?.a ?? this.base.a})
    }
  }

  const base = new Example();
  // const override = new ExampleOverrider(base);
  // override.a = 10;
  const override = new ExampleOverrideOrchestrator(base);
  override.overrides.a = 10;
</script>

<div>
  Base
  <div>
    a
    <label>
      <input type=range bind:value={base.a} />
      {base.a}
    </label>
  </div>
  <div>
    a² {base.partiallyDerivedObject.aSquared}
  </div>
</div>

<div style:border-top="1px solid CanvasText">
  Override
  <div>
    a
    <label style:display=block>
      <!-- If checked, instance the key in .overrides using the value from the base, then reveal an input to change it -->
      <input
        type=checkbox
        bind:checked={
          () => override.overrides.a != null,
          (v) => {
            if (v) {
              override.overrides.a = base.a;
            } else {
              delete override.overrides.a;
            }
          }
        }
        />
      Override?
    </label>
    {#if override.overrides.a != null}
      <label>
        <input type=range bind:value={override.overrides.a} />
        {override.overrides.a}
      </label>
    {/if}
  </div>
  <div>
    a² {override.override.partiallyDerivedObject.aSquared}
  </div>
</div>
