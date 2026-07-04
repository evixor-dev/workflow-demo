import type { EvixorRuntimeApi } from "@evixor/evixor-runtime";

/**
 * Computes a * b.
 *
 * Input:  { a: number, b: number }
 * Output: a * b
 */
export function multiply(runtime: EvixorRuntimeApi) {
  const { a, b } = runtime.getInput<{ a: number; b: number }>();
  runtime.submitDrop(a * b);
}
