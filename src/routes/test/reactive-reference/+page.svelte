<script lang="ts">

  // Set of properties that result in derived read-onlys
  interface ExampleInterface {
    a: number;
    b: number;
    readonly aPlusBString: string;
    reactiveObject: {readonly aSquared: number, readonly aPlusB: number, optionalZ?: string};
  }

  class Example implements ExampleInterface {
    a = $state(1);
    b = $state(2);
    aPlusBString = $derived(`${this.a} + ${this.b} = ${this.a + this.b}`);
    reactiveObject = $state({});

    constructor() {
      // Discrete nested properties of a reactive object driven by reactive properties
      $effect(() => {
        this.reactiveObject.aSquared = this.a ** 2;
      })
      $effect(() => {
        this.reactiveObject.aPlusB = this.a + this.b;
      })
    }
  }
  class ExampleOverrider extends Example {
    readonly base: ExampleInterface;
    readonly overridden: Partial<ExampleInterface>;

    constructor(base: Example, initialOverride?: Partial<ExampleInterface>) {
      super();
      this.base = base;
      this.overridden = $state(initialOverride ?? {});
      // Generic to any non-readonly attributes of base?
      this.a = $derived(this.overridden?.a ?? this.base.a);
      this.b = $derived(this.overridden?.b ?? this.base.b);
    }
  }

  const base = new Example();
  const override = new ExampleOverrider(base);
  // override.overridden.a = 10;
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
</div>

<div>
  Override
  <div>
    a
    <label style:display=block>
      <!-- If checked, spool up an override by setting it to its base's value and reveal an input to change it -->
      <input type=checkbox />
      Override?
    </label>
    <label>
      <input type=range bind:value={base.a} />
      {base.a}
    </label>
  </div>
</div>
