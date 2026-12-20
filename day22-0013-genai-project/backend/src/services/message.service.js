import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import { getConversation } from "./conversation.service.js";
import { generateTitle } from "./ai/ai-title.service.js";
import { generateResponse } from "./ai/ai-response.service.js";

function notFoundError() {
  const error = new Error("Conversation not found.");
  error.statusCode = 404;
  return error;
}

export async function createMessage(userId, conversationId, content) {
  const conversation = await getConversation(userId, conversationId);

  const conversationHistory = (
    await Message.find({
      conversation: conversation._id,
    })
      .sort({ createdAt: -1, _id: -1 })
      .limit(20)
      .lean()
  ).reverse();

  const isFirstMessage = conversationHistory.length === 0;

  const message = new Message({
    conversation: conversation._id,
    user: userId,
    role: "user",
    content,
  });

  await message.save();

  const activityUpdate = await Conversation.updateOne(
    { _id: conversationId, user: userId },
    { $set: { updatedAt: new Date() } },
  );

  if (activityUpdate.matchedCount === 0) {
    await Message.deleteOne({ _id: message._id, conversation: conversationId });
    throw notFoundError();
  }

  if (isFirstMessage && conversation.title === "New chat") {
    try {
      const result = await generateTitle(content);

      await Conversation.updateOne(
        {
          _id: conversationId,
          user: userId,
          title: "New chat",
        },
        {
          $set: { title: result.title },
        },
      );
    } catch (error) {
      console.error("Conversation title generation failed:", error);
    }
  }

  let assistantMessage = null;

  try {
    const aiResponse = await generateResponse(
      conversationHistory,
      message.content,
    );

    assistantMessage = new Message({
      conversation: conversation._id,
      user: userId,
      role: "assistant",
      content: aiResponse,
    });

    await assistantMessage.save();

    await Conversation.updateOne(
      { _id: conversationId, user: userId },
      { $set: { updatedAt: new Date() } },
    );
  } catch (error) {
    console.error("AI response generation failed:", error);
  }

  const updatedConversation = await Conversation.findOne({
    _id: conversationId,
    user: userId,
  });

  return {
    message,
    assistantMessage,
    conversation: updatedConversation,
  };
}

export async function getMessages(userId, conversationId, { page, limit }) {
  await getConversation(userId, conversationId);

  const filter = { conversation: conversationId };
  const skip = (page - 1) * limit;
  const [messages, total] = await Promise.all([
    Message.find(filter).sort({ createdAt: 1, _id: 1 }).skip(skip).limit(limit),
    Message.countDocuments(filter),
  ]);

  return {
    messages,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}
