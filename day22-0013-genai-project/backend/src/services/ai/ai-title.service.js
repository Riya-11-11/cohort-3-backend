import { ChatGroq } from "@langchain/groq";
import { GROQ_API_KEY } from "../../config/env.js";
import { SystemMessage, HumanMessage } from "langchain";
import * as z from "zod";

const model = new ChatGroq({
  model: "qwen/qwen3.8-27b",
  apiKey: GROQ_API_KEY,
});

const structureModel = model.withStructuredOutput(
  z.object({
    title: z
      .string()
      .min(1)
      .max(60)
      .describe("The title of the conversation based on the user's message"),
  }),
  {
    method: "jsonMode",
  },
);

/**
 * @function generateTitle
 * @params {string} message - The user's message to generate a title for coinversation
 * @returns {Promise<{title:string}>} The genrated title
 */

export async function generateTitle(message) {
  const systemMessage = new SystemMessage(
    `You are a title generator for a conversation.

  Generate a concise, relevant title based on the user's message.

  Follow these rules:
  1. The title must be in English.
  2. The title must not exceed 60 characters.
  3. Focus on the main topic of the user's message.
  4. Avoid unnecessary words.

  You MUST return your response in JSON format.
  The JSON object must have exactly this structure:
  {"title": "Generated conversation title"}
  `,
  );
  const humanMessage = new HumanMessage(message);

  const response = await structureModel.invoke([systemMessage, humanMessage]);
  return response;
}
