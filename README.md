# workflow-demo

A demonstration project for [`@evixor/evixor-runtime`](https://www.npmjs.com/package/@evixor/evixor-runtime) — an execution runtime for building and orchestrating modular, stateful pipelines.

> **Note:** This is the initial, minimal example. More complex demos will be added over time.

## What's Inside

This project illustrates several core Evixor runtime concepts:

| Concept | Example |
|---|---|
| **Pipeline definition** | Chaining `.next()` and `.step()` calls to describe a workflow |
| **Step functions** | Reusable, stateless units of work (`add`, `subtract`, `multiply`, `divide`) |
| **State management** | Passing data between steps via `ctx.state`, `ctx.current.input`, and `ctx.current.drop` |
| **Sub-pipelines** | Nesting a `fibonacci` pipeline inside the `math` pipeline |
| **Control re-runs** | Looping inside a pipeline with `controlReRun()` until a condition is met |
| **Host loop** | Driving execution to completion with `hostLayer.doLoop()` |
| **Timeline inspection** | Retrieving the full execution history after a workflow finishes |

## Prerequisites

- [Node.js](https://nodejs.org/) >= 18
- [pnpm](https://pnpm.io/) (or npm / yarn)

## Getting Started

```bash
# Install dependencies
pnpm install

# Run the demo
pnpm start
```

The script will:

1. Start a `math` workflow with payload `{ a: 3, b: 7 }`.
2. Execute the pipeline (add → multiply → subtract → divide → fibonacci).
3. Print the full execution timeline of every pipeline as JSON to the console.

### Expected output (abridged)

```json
[
  [
    {"type": "start", "pipelineName": "math", "workflowId": "..."},
    {"type": "step", "stepName": "init"},
    {"type": "step", "stepName": "add", "result": {"drops": [11]}},
    {"type": "step", "stepName": "multiply", "result": {"drops": [77]}},
    {"type": "step", "stepName": "subtract", "result": {"drops": [-74]}},
    {"type": "step", "stepName": "divide", "result": {"drops": [-10.5714...]}},
    {"type": "step", "stepName": "subpipeline", "result": {"drops": [[1,2,3,5,8]]}},
    {"type": "step", "stepName": "submit", "result": {"drops": [[1,2,3,5,8]]}},
    {"type": "end"}
  ]
]
```

## Project Structure

```
workflow-demo/
├── src/
│   ├── index.ts          # Entry point — starts the workflow and prints timelines
│   ├── register.ts       # Pipeline registry (maps names to builders)
│   ├── pipelines/
│   │   ├── math.ts       # Arithmetic pipeline with a Fibonacci sub-pipeline
│   │   └── fibonacci.ts  # Re-run-based Fibonacci sequence generator
│   └── steps/
│       ├── index.ts      # Barrel re-export
│       ├── add.ts
│       ├── subtract.ts
│       ├── multiply.ts
│       └── divide.ts
├── package.json
├── tsconfig.json
└── .gitignore
```

## How It Works

### 1. Step functions (`src/steps/`)

Each step is a plain function that receives an `EvixorRuntimeApi`, reads its input, and calls `runtime.submitDrop()`:

```ts
export function add(runtime: EvixorRuntimeApi) {
  const { a, b } = runtime.getInput<{ a: number; b: number }>();
  runtime.submitDrop(a + b);
}
```

### 2. Pipelines (`src/pipelines/`)

A pipeline is built by chaining `.next()` (transformation) and `.step()` (execution) calls:

```ts
export default (pl: EvixorPipeline) =>
  pl
    .next((ctx) => { /* transform & set ctx.current.input */ })
    .step("add", add)
    .next((ctx) => { /* feed previous result into next step */ })
    .step("multiply", multiply)
    // ...
    .step("submit", (runtime) => runtime.submitDrop(runtime.getInput()));
```

### 3. Registry (`src/register.ts`)

Maps pipeline names (strings) to their builder functions so the host layer can resolve them at runtime:

```ts
const pipelineEntries: [string, PipelineBuilderFn][] = [
  ["math", mathBuilder],
  ["fibonacci", fibonacciBuilder],
];
export default new Map(pipelineEntries);
```

### 4. Entry point (`src/index.ts`)

Creates in-memory persistence and host layers, starts a workflow by name, runs the host loop, and dumps the timeline:

```ts
const persistLayer = new InMemoryPersistLayer();
const hostLayer = new InMemoryHostLayer(persistLayer, pipelineRegistry);

const workflowId = await startWorkflow(undefined, "math", { a: 3, b: 7 }, ...);
await hostLayer.doLoop({});

// Inspect results
const timelines = await persistLayer.listTimeline(workflowId);
console.log(JSON.stringify(timelines));
```

## License

The demo source code in this repository is licensed under the MIT License.
The underlying [`@evixor/evixor-runtime`](https://www.npmjs.com/package/@evixor/evixor-runtime) package is governed by a separate proprietary license — refer to its own terms for details.
