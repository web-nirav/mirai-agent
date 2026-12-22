import { z } from "zod";

export const projectPlanSchema = z.object({
  title: z.string(),
  summary: z.string(),

  phases: z.array(
    z.object({
      name: z.string(),
      description: z.string(),
      duration: z.string(),
      tasks: z.array(z.string()),
    }),
  ),

  risks: z.array(z.string()),
});

export type ProjectPlan = z.infer<
  typeof projectPlanSchema
>;