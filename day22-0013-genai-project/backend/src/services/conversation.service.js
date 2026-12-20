import Conversation from '../models/conversation.model.js';
import Message from '../models/message.model.js';

//helper function to create a not found error for conversations
function notFoundError() {
  const error = new Error('Conversation not found.');
  error.statusCode = 404;
  return error;
}

export async function createConversation(userId, values) {
  // Create a new conversation document with the provided userId and values, then save it to the database.
  const conversation = new Conversation({ user: userId, ...values });
  await conversation.save();
  return conversation;
}

function escapeRegularExpression(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getConversations(userId, { page, limit, search }) {
  const filter = { user: userId };
  const skip = (page - 1) * limit;
  const normalizedSearch = search?.trim() ?? '';

  if (normalizedSearch) {
    filter.title = {
      $regex: escapeRegularExpression(normalizedSearch),
      $options: 'i',
    };
  }

  const query = normalizedSearch
    ? Conversation.aggregate([
        { $match: filter },
        {
          $addFields: {
            relevance: {
              $cond: [
                {
                  $eq: [
                    { $toLower: '$title' },
                    normalizedSearch.toLowerCase(),
                  ],
                },
                0,
                1,
              ],
            },
          },
        },
        { $sort: { relevance: 1, updatedAt: -1 } },
        { $skip: skip },
        { $limit: limit },
      ])
    : Conversation.find(filter)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit);

  const [conversations, total] = await Promise.all([
    query,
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
    { $set: values }, // Update the conversation with the provided values[title]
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
  // Delete all messages associated with the deleted conversation to maintain data integrity and avoid orphaned messages in the database.
  await Message.deleteMany({ conversation: conversationId });
}
