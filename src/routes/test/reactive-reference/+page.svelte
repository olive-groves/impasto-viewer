<script lang="ts">

  interface ExistingObjectSpec {
    // What is normally a prop that can be written and read becomes an output/derived
    // This simulates a MapLibre layer spec property becoming readonly
    becomesDerived: number,
    remainsDriven?: number,
  }

  // Set of driving properties and their respective derived values
  interface DrivenExampleInterface {
    a: number;

    readonly aString: string;

    partiallyDerivedObject: {readonly aSquared: number, readonly aHalf: number, optionalZ?: string};
    existingObjectSpec:  {
      readonly becomesDerived: number,
    } & ExistingObjectSpec
  }

  class DrivenExample implements DrivenExampleInterface {
    // To achieve driving AND overrideability, use inputs, setters, and getters so that
    // 'this.a' can be overridden via effect in override subclass constructors.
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

  class DrivenExampleOverrider {
    private base: DrivenExample;
    readonly override: DrivenExample;

    // Prevent re-assign of overrides because it is wholly initialized as state
    readonly overrides: Partial<DrivenExampleInterface>

    constructor(base: DrivenExample, initialOverrides?: Partial<DrivenExampleInterface>) {
      this.base = base;
      this.override = new DrivenExample();
      this.overrides = $state(initialOverrides ?? {});
      $effect(() => {this.override.a = this.overrides?.a ?? this.base.a})
    }
  }
  // class ExampleOverrider extends Example {
  //   readonly base: ExampleInterface;
  //   readonly overridden: Partial<ExampleInterface>;

  //   // Fragile! Someone might call this.a = X and expect the "X" to set to the override;
  //   // we need to enforce they instead call this.overridden.a = X. How? Hmm...
  //   constructor(base: Example, initialOverride?: Partial<ExampleInterface>) {
  //     super();
  //     this.base = base;
  //     this.overridden = $state(initialOverride ?? {});
  //     // Generic to any non-readonly attributes of base?
  //     $effect(() => {this.a = this.overridden?.a ?? this.base.a})
  //   }
  // }

  const base = new DrivenExample();
  const overrides: DrivenExampleOverrider[] = $state([]);
  overrides.push(
    new DrivenExampleOverrider(base),
    new DrivenExampleOverrider(base, {a: 10}),
    new DrivenExampleOverrider(base, {a: 50}),
  )
</script>

<h1>Override Example</h1>

<div>
  <h2>Base</h2>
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


<h2>Overrides</h2>
<div style:display=flex style:flex-wrap=wrap style:background="alpha(from CanvasText / 10%)">
  {#each overrides as override, i}
    <div style:flex="1 1 0px" style:border-top="alpha(from CanvasText / 50%)">
      <h3>{i}</h3>
      <div>
        a
        <div>
          a² {override.override.partiallyDerivedObject.aSquared}
        </div>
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
    </div>
  {/each}
</div>
