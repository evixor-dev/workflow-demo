/**
 * fibonacci — A re-run-based pipeline that produces a Fibonacci sequence
 *             up to (and including) the first value >= target.
 *
 * The pipeline uses `controlReRun` to loop: on each iteration it adds the
 * last two sequence numbers and appends the result.  When the newest value
 * meets or exceeds `target`, the loop stops and the full sequence is
 * submitted as the final drop.
 *
 * Payload: { target: number, current?: number[] }
 */

import { EvixorPipeline, EvixorCtx, EvixorRuntimeApi, SubpipelineReturnsEntry, controlReRun } from "@evixor/evixor-runtime";
import { add } from "../steps/index.js";

export default (pl: EvixorPipeline) =>
  pl
    .next((ctx: EvixorCtx) => {
      const { current } = ctx.payload;
      if (!current) {
        ctx.current.feed = { a: 1, b: 2 }
      } else {
        ctx.current.feed = { a: current[current.length - 2], b: current[current.length - 1] }
      }
    })
    .step("add", add)
    .next((ctx: EvixorCtx) => {
      const result = ctx.current.drop[0];
      const { target, current } = ctx.payload;
      if (current) {
        ctx.current.feed = { target, current: [...current, result] };
      } else {
        ctx.current.feed = { target, current: [1, 2, result] };
      }

      if (result < target) {
        controlReRun(ctx);
        return;
      }
    })
    .step("submit", (runtime: EvixorRuntimeApi) => {
      const { current } = runtime.getFeed();
      runtime.submitDrop(current);
    });
