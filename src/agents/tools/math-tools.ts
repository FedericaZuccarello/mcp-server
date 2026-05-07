import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { addNumbers, multiplyNumbers } from "../../services/math.js";

export function buildMathTools() {
  return [
    tool(
      async ({ a, b }: { a: number; b: number }) =>
        JSON.stringify({ result: addNumbers(a, b) }),
      {
        name: "add",
        description: "Add two numbers.",
        schema: z.object({
          a: z.number(),
          b: z.number()
        })
      }
    ),
    tool(
      async ({ a, b }: { a: number; b: number }) =>
        JSON.stringify({ result: multiplyNumbers(a, b) }),
      {
        name: "multiply",
        description: "Multiply two numbers.",
        schema: z.object({
          a: z.number(),
          b: z.number()
        })
      }
    )
  ];
}
