import { ChatGroq } from "@langchain/groq";
import { env } from "../../config/env.js";
import { SystemMessage, HumanMessage } from "langchain";
import * as z from "zod";

const model = new ChatGroq({
  model: "qwen/qwen3.8-27b",
  apiKey: env.GROQ_API_KEY,
});

const structureModel = model.withStructuredOutput({
  title: z
    .string()
    .min(1)
    .max(60)
    .describe(
      "The title of the conversation on the basis of the user's message",
    ),
});

/**
 * @function generateTitle
 * @params {string} message - The user's message to generate a title for coinversation
 * @returns {Promise<{title:string}>} The genrated title
 */

export async function generateTitle(message) {
  const systemMessage = new SystemMessage(
    `You are a title generator for a conversation. You will be provided with a user's message and you need to generate a title for the conversation based on the user's message. The title should be concise, relevant, and accurately reflect the content of the user's message. The title should be in English and should not exceed 60 characters in length. Please provide only the title without any additional text or formatting.
     
    ## Follow these guidelines when generating the title:
    1. Relevance: Ensure that the title accurately reflects the content of the user's message.
    2. Conciseness: Keep the title brief and to the point, ideally under 60 characters.
    3. Clarity: Use clear and understandable language that conveys the essence of the user's message.
    4. length: The title should not exceed 60 characters in length.
    5.Focus on the main topic: Identify the primary subject or theme of the user's message and highlight it in the title.
    `,
  );

  const humanMessage = new HumanMessage(message);

    const response = await structureModel.call([systemMessage, humanMessage]);
    return response;
}
