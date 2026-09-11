import type { EvixorRuntimeApi } from "@evixor/evixor-runtime";

/**
 * Computes a - b.
 *
 * Input:  { a: number, b: number }
 * Output: a - b
 */
export function subtract(runtime: EvixorRuntimeApi) {
  const { a, b } = runtime.getFeed<{ a: number; b: number }>();
  runtime.submitDrop(a - b);
}
