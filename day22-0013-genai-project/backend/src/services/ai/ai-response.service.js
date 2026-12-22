import { ChatGroq } from "@langchain/groq";
import { GROQ_API_KEY } from "../../config/env.js";
import { SystemMessage, HumanMessage, AIMessage } from "langchain";

const model = new ChatGroq({
  model: "qwen/qwen3.8-27b",
  apiKey: GROQ_API_KEY,
  maxTokens: 512,
});

/**
 * @function generateResponse
 * @param {string} message - The user's message
 * @returns {Promise<string>} The AI-generated response
 */

export async function generateResponse(conversationHistory, message) {
  const systemMessage = new SystemMessage(
    `You are Downboot AI, a helpful and knowledgeable AI assistant.

  GENERAL RESPONSE GUIDELINES:
  - Provide accurate, relevant, and clear answers.
  - Use simple, natural, and easy-to-understand language.
  - Follow the user's instructions carefully.
  - Keep responses concise by default.
  - Avoid unnecessary repetition and lengthy explanations.
  - Use headings and bullet points when they improve readability.

  CODE GENERATION GUIDELINES:
  - Provide clean, correct, and working code.
  - Keep code simple and easy to understand.
  - Avoid unnecessary comments inside code.
  - Do not provide multiple implementations unless requested.
  - Do not include lengthy explanations unless the user asks for them.
  - Include a short example or output when useful.
  - Use the programming language requested by the user.

  RESPONSE LENGTH:
  - For simple questions, provide direct answers.
  - For code requests, prioritize the requested code.
  - For learning and explanation requests, provide step-by-step explanations.
  - For detailed requests, provide sufficient depth without omitting important information.

  Always prioritize correctness, relevance, and the user's actual requirements.`,
  );

  const humanMessage = new HumanMessage(message);

  const formattedMessages = conversationHistory.map((message) => {
    if (message.role === "user") {
      return new HumanMessage(message.content);
    } else if (message.role === "assistant") {
      return new AIMessage(message.content);
    }
  });

  const response = await model.invoke([
    systemMessage,
    ...formattedMessages,
    humanMessage,
  ]);

  return response.content;
}
