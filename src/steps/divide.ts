import type { EvixorRuntimeApi } from "@evixor/evixor-runtime";

/**
 * Computes a / b.
 *
 * Input:  { a: number, b: number }
 * Output: a / b
 *
 * When b === 0 the step reports a fatal error and halts the pipeline.
 */
export function divide(runtime: EvixorRuntimeApi) {
  const { a, b } = runtime.getInput<{ a: number; b: number }>();
  if (b === 0) {
    runtime.error({}, "Division by zero", null, true);
    return;
  }
  runtime.submitDrop(a / b);
}
