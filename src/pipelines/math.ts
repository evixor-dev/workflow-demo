/**
 * math — A demonstration pipeline that chains arithmetic operations
 *         and concludes with a Fibonacci sub-pipeline.
 *
 * Flow:
 *   init → add → multiply → subtract → divide → fibonacci(subpipeline) → submit
 *
 * Each `.next()` handler transforms `ctx.current.input` to feed the next step.
 * The pipeline demonstrates: state management, sub-pipeline invocation,
 * drop-based result passing, and step parameterization via payload.
 */

import { EvixorPipeline, EvixorCtx, EvixorRuntimeApi, SubpipelineReturnsEntry } from "@evixor/evixor-runtime";
import { add, divide, multiply, subtract } from "../steps/index.js";

export default (pl: EvixorPipeline) =>
  pl
    // Absorb payload values and prepare the first input
    .next((ctx: EvixorCtx) => {
      const { a, b } = ctx.payload;
      ctx.state = {
        ...ctx.state,
        absPayload: { a: Math.abs(a), b: Math.abs(b) },
      };
      ctx.current.input = { a: ctx.state.absPayload.a, b: 8 };
    })

    .step("add", add)

    // Feed b * (a + b) into multiplication
    .next((ctx: EvixorCtx) => {
      ctx.current.input = { a: ctx.state.absPayload.b, b: ctx.current.drop[0] };
    })

    .step("multiply", multiply)

    // Feed a * b into subtraction
    .next((ctx: EvixorCtx) => {
      ctx.current.input = { a: ctx.state.absPayload.a, b: ctx.current.drop[0] };
    })

    .step("subtract", subtract)

    // Feed |a - b| * b into division
    .next((ctx: EvixorCtx) => {
      ctx.current.input = { a: Math.abs(ctx.current.drop[0]), b: ctx.state.absPayload.b };
    })

    .step("divide", divide)

    // Normalise the division result to [5, 9] and set as Fibonacci target
    .next((ctx: EvixorCtx) => {
      let target = Math.floor(ctx.current.drop[0]) % 10;
      target = target < 5 ? 5 : target;
      ctx.current.input = { target };
    })

    // Run Fibonacci sub-pipeline, then use its output as the final value
    .subpipeline("fibonacci", (ctx: EvixorCtx, returns: SubpipelineReturnsEntry) => {
      ctx.current.input = returns.drops[0];
    })

    // Pass-through: submit whatever input was set
    .step("submit", (runtime: EvixorRuntimeApi) => {
      runtime.submitDrop(runtime.getInput());
    });
