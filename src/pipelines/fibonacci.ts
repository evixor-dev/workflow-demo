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

import { EvixorPipeline, EvixorCtx, EvixorRuntimeApi, controlReRun } from "@evixor/evixor-runtime";
import { add } from "../steps/index.js";

export default (pl: EvixorPipeline) =>
  pl
    // Seed the sequence: [1, 2] on first run, or compute the next term
    .next((ctx: EvixorCtx) => {
      const { current: sequence } = ctx.payload;
      if (!sequence) {
        ctx.current.input = { a: 1, b: 2 };
      } else {
        ctx.current.input = { a: sequence[sequence.length - 2], b: sequence[sequence.length - 1] };
      }
    })

    .step("add", add)

    // Append the result, check against target, and decide whether to re-run
    .next((ctx: EvixorCtx) => {
      const result = ctx.current.drop[0];
      const { target, current: sequence } = ctx.payload;

      const nextSequence = sequence
        ? [...sequence, result]
        : [1, 2, result];

      ctx.current.input = { target, current: nextSequence };

      if (result < target) {
        controlReRun(ctx);
      }
    })

    // Submit the complete sequence as the final output
    .step("submit", (runtime: EvixorRuntimeApi) => {
      const { current: sequence } = runtime.getInput<{ current: number[] }>();
      runtime.submitDrop(sequence);
    });
