/**
 * workflow-demo — A demonstration project for @evixor/evixor-runtime.
 *
 * This script starts a "math" workflow, runs the host loop to completion,
 * then fetches and prints the full timeline of every pipeline that was
 * created during execution.
 *
 * Run: pnpm start  (or: npx tsx src/index.ts)
 */

import { startWorkflow, InMemoryPersistLayer, InMemoryHostLayer, workflowIdToString, parseWorkflowId } from "@evixor/evixor-runtime";
import pipelineRegistry from "./register.js";

const persistLayer = new InMemoryPersistLayer();
const hostLayer = new InMemoryHostLayer(persistLayer, pipelineRegistry);

// Start the "math" workflow with initial payload { a: 3, b: 7 }
const workflowId = await startWorkflow(undefined, "math", { a: 3, b: 7 }, undefined, undefined, persistLayer, hostLayer);

// Run the host loop until all pipelines complete
await hostLayer.doLoop({});

// Collect each pipeline's full timeline
const wid = parseWorkflowId(workflowId);
const pipelines = await persistLayer.findAllPipelines(wid.rootId);

const timelinePromises = pipelines.map(async (pipeline) => {
  const widStr = workflowIdToString(pipeline.workflowId);
  return persistLayer.listTimeline(widStr);
});

const timelines = await Promise.all(timelinePromises);

// Filter out any null/undefined entries (defensive)
const validTimelines = timelines.filter((tl): tl is NonNullable<typeof tl> => tl != null);

const serializedResult = JSON.stringify({timelines: validTimelines});
console.log(serializedResult);
