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

## Viewing Your Timeline on https://evixor.org

Once the workflow finishes, you'll get a JSON blob printed to the console with the full execution history. Here's how to visualize it:

### 1. Copy the console output

Just select and copy the JSON that gets printed after `pnpm start` — from the first `{` all the way to the last `}`. It contains every pipeline run, every step, and their timing.
![local timeline](./images/local_timeline.png)

### 2. Head over to evixor.org

Open https://evixor.org in your browser and do the following:

- **Sign in** with your GitHub account (there's a GitHub login button on the page).
![sign in with github](./images/sign_in_with_github.png)
- Click **Playground** at the top of the homepage — that takes you to the demo dashboard.
![playground](./images/playground.png)
- **Create a tenant** — give it any name you like. A tenant is basically your own isolated workspace.
![create tenant](./images/create_tenant.png)
- In the left sidebar, click **Timelines**.
![timelines](./images/timelines.png)
- In the top-right corner, click the **Load JSON** button, then paste the JSON you copied earlier.
![load_json](./images/load_json.png)
![submit timeline json](./images/submit_timeline_json.png)
- Boom — your workflow now shows up as a Gantt chart. Each pipeline is a row, and each step is a colored bar on that row.
![workflow timeline](./images/workflow_timeline.png)

### 3. Dig into the details

- Click on the **math** pipeline row to expand it — you'll see every individual step (add, multiply, subtract, divide, fibonacci) laid out as separate bars.
![math_pipeline](./images/math_pipeline.png)
- Click on any **step** bar, and a panel slides in with the full step info: input, output, duration, status — everything.
![add_step](./images/add_step.png)

## Running the Workflow Directly on https://evixor.org

You can also upload your own code to evixor.org and run it right in the browser. No local setup needed.

### 1. Package your code into a zip

Zip up these files and folders from the project root:

```
pipelines/
steps/
register.ts
```

Just those three — no need to include `node_modules`, `package.json`, or `tsconfig.json`.

### 2. Upload and activate on evixor.org

- Open https://evixor.org and **sign in** with GitHub.
![sign in with github](./images/sign_in_with_github.png)
- Click **Playground** at the top of the homepage — that takes you to the demo dashboard.
![playground](./images/playground.png)
- **Create a tenant** if you haven't already.
![create tenant](./images/create_tenant.png)
- In the left sidebar, click **Bundles**.
![bundles](./images/bundles.png)
- Drag your zip file onto the upload panel. It'll show up as a new row in the bundle list.
![upload_panel](./images/upload_panel.png)
- On that row, click the **kebab menu** (the three vertical dots on the right) and select **Activate Bundle**.
![active_bundle](./images/active_bundle.png)

### 3. Run the workflow

- Click on the activated bundle to enter the **Pipelines** page. You'll see all registered pipelines listed there.
![click bundle](./images/click_bundle.png)
- Find the **math** row and click the **play button** on the right.
![run math](./images/run_math.png)
- A dialog pops up — paste in `{ "a": 3, "b": 7 }` and hit **Confirm**.
![enter_payload](./images/enter_payload.png)
- The page will show a popup with a **Workflow ID** for your newly started workflow. Jot it down or keep the tab open.
![workflow id](./images/workflow_id.png)

### 4. Check the timeline

- In the left sidebar, click **Timelines**.
![timelines](./images/timelines.png)
- Find the entry matching your rootId and click it.
![find_workflow](./images/find_workflow.png)
- The page jumps to a Gantt-chart view of your workflow. Same deal as before — click on **math pipeline** to expand it into individual steps, and click any **step** to see its full details (input, output, timing, status).
![server run timeline](./images/server_run_timeline.png)
![server_run_add_step](./images/server_run_add_step.png)

## License

The demo source code in this repository is licensed under the MIT License.
The underlying [`@evixor/evixor-runtime`](https://github.com/evixor-dev/evixor-runtime) package is also licensed under the [MIT License](https://github.com/evixor-dev/evixor-runtime/blob/main/LICENSE).
