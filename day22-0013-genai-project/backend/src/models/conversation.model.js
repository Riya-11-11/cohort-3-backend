import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId, //refers to the User model
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      trim: true,
      minlength: 1,
      maxlength: 120,
      default: 'New chat',
    },
  },
  { timestamps: true },
);

// Create an index on the user field and the updatedAt field to optimize queries that retrieve conversations for a specific user, sorted by the most recently updated.
conversationSchema.index({ user: 1, updatedAt: -1 });

// Create a model for the conversation schema. If a model with the name 'Conversation' already exists, use that instead of creating a new one. This is useful in serverless environments where the code may be executed multiple times, and we want to avoid redefining the model.
const Conversation =
  mongoose.models.Conversation || mongoose.model('Conversation', conversationSchema);

export default Conversation;

// This model represents a conversation in the database. Each conversation is associated with a user and has a title. The schema includes timestamps for when the conversation was created and last updated. An index is created on the user field and the updatedAt field to optimize queries that retrieve conversations for a specific user, sorted by the most recently updated.
