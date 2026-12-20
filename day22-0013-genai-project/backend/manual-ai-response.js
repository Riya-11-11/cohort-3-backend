import { generateResponse } from "./src/services/ai/ai-response.service.js";

try {
  // First message
  const firstMessage = "My name is Riya and I am learning JavaScript.";

  const firstResponse = await generateResponse([], firstMessage);

  console.log("First AI Response:", firstResponse);

  // Store the conversation history
  const conversationHistory = [
    {
      role: "user",
      content: firstMessage,
    },
    {
      role: "assistant",
      content: firstResponse,
    },
  ];

  // Second message
  const secondResponse = await generateResponse(
    conversationHistory,
    "What is my name and what am I learning?",
  );

  console.log("\nSecond AI Response:", secondResponse);
} catch (error) {
  console.error("Response generation failed:", error);
}