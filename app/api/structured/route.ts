import {
  convertToModelMessages,
  Output,
  streamText,
  type UIMessage,
} from "ai";

import { chatModel } from "@/lib/ai/model";
import { projectPlanSchema } from "@/lib/ai/schemas";

export async function POST(request: Request) {
  try {
    const {
      messages,
    }: {
      messages: UIMessage[];
    } = await request.json();

    const result = streamText({
      model: chatModel,

      system: `
                You are a project planning assistant.

                Create a practical software project plan from the user's request.

                Return:
                - a concise title
                - a useful summary
                - implementation phases
                - concrete tasks
                - realistic duration estimates
                - important risks

                Do not return markdown.
      `.trim(),

      messages: await convertToModelMessages(messages),

      output: Output.object({
        schema: projectPlanSchema,
      }),
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error(
      "Structured output API error:",
      error,
    );

    return new Response(
      JSON.stringify({
        error: "Unable to generate structured output.",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      },
    );
  }
}