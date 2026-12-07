import Conversation from '../models/conversation.model.js';
import Message from '../models/message.model.js';

function notFoundError() {
  const error = new Error('Conversation not found.');
  error.statusCode = 404;
  return error;
}

export async function createConversation(userId, values) {
  const conversation = new Conversation({ user: userId, ...values });
  await conversation.save();
  return conversation;
}

export async function getConversations(userId, { page, limit }) {
  const filter = { user: userId };
  const skip = (page - 1) * limit;
  const [conversations, total] = await Promise.all([
    Conversation.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit),
    Conversation.countDocuments(filter),
  ]);

  return {
    conversations,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function getConversation(userId, conversationId) {
  const conversation = await Conversation.findOne({ _id: conversationId, user: userId });
  if (!conversation) {
    throw notFoundError();
  }
  return conversation;
}

export async function updateConversation(userId, conversationId, values) {
  const conversation = await Conversation.findOneAndUpdate(
    { _id: conversationId, user: userId },
    { $set: values },
    { new: true, runValidators: true },
  );
  if (!conversation) {
    throw notFoundError();
  }
  return conversation;
}

export async function deleteConversation(userId, conversationId) {
  const result = await Conversation.deleteOne({ _id: conversationId, user: userId });
  if (result.deletedCount === 0) {
    throw notFoundError();
  }
  await Message.deleteMany({ conversation: conversationId });
}
