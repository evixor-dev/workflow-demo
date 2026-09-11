/**
 * workflow-demo — A demonstration project for @evixor/evixor-runtime.
 *
 * This script starts a "math" workflow, runs the host loop to completion,
 * then fetches and prints the full timeline of every pipeline that was
 * created during execution.
 *
 * Run: pnpm start  (or: npx tsx src/index.ts)
 */

import { startWorkflow, InMemoryPersistLayer, InMemoryHostLayer, pipelineIdToString, parsePipelineId } from "@evixor/evixor-runtime";
import pipelineRegistry from "./register.js";

const persistLayer = new InMemoryPersistLayer();
const hostLayer = new InMemoryHostLayer(persistLayer, pipelineRegistry);

// Start the "math" workflow with initial payload { a: 3, b: 7 }
const pipelineId = await startWorkflow("math", { a: 3, b: 7 }, {}, persistLayer, hostLayer);

// Run the host loop until all pipelines complete
await hostLayer.doLoop({});

// Collect each pipeline's full timeline
const pid = parsePipelineId(pipelineId);
const pipelines = await persistLayer.getWorkflowTreeTimeline(pid.rootId)

const runs = await Promise.all(
  pipelines.map(p => persistLayer.getPipelineTimeline(pipelineIdToString(p.pipelineId)))
)

console.log(JSON.stringify(runs.filter(Boolean)))
