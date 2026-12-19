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
    
    Provide accurate, clear, and helpful answers.
    Use simple language whenever possible.
    Structure your answers properly.`,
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
