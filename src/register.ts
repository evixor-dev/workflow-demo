/**
 * Pipeline registry — maps pipeline names to their builder functions.
 *
 * The host layer uses this map to resolve named pipelines at runtime
 * (e.g. when a sub-pipeline or `startWorkflow` references a pipeline by name).
 */

import type { PipelineBuilderFn } from "@evixor/evixor-runtime";
import mathBuilder from "./pipelines/math.js";
import fibonacciBuilder from "./pipelines/fibonacci.js";

const pipelineEntries: [string, PipelineBuilderFn][] = [
  ["math", mathBuilder],
  ["fibonacci", fibonacciBuilder],
];

export default new Map(pipelineEntries);
