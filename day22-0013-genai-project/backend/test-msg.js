import { generateResponse } from "./src/services/ai/ai-response.service.js";

try {
  const result = await generateResponse(
    "I want to learn JavaScript from basics and become a full-stack developer.",
  );

  console.log("Generated Response:", result);
} catch (error) {
  console.error("Response generation failed:", error);
}
