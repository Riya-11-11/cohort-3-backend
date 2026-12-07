import Conversation from '../models/conversation.model.js';
import Message from '../models/message.model.js';
import { getConversation } from './conversation.service.js';

function notFoundError() {
  const error = new Error('Conversation not found.');
  error.statusCode = 404;
  return error;
}

export async function createMessage(userId, conversationId, content) {
  const conversation = await getConversation(userId, conversationId);
  const message = new Message({
    conversation: conversation._id,
    user: userId,
    role: 'user',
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

  return message;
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
