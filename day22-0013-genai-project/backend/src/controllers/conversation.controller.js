import {
  createConversation as createConversationRecord,
  deleteConversation as deleteConversationRecord,
  getConversation as getConversationRecord,
  getConversations as getConversationRecords,
  updateConversation as updateConversationRecord,
} from '../services/conversation.service.js';

export async function createConversation(request, response) {
  const conversation = await createConversationRecord(
    request.user.id,
    request.validatedConversation, //here we are passing the validated conversation data from the request to the service layer to create a new conversation record in the database
  );
  response.status(201).json({ success: true, conversation });
}

export async function getConversations(request, response) {
  const result = await getConversationRecords(request.user.id, request.validatedPagination);
  response.status(200).json({ success: true, ...result });
}

export async function getConversation(request, response) {
  const conversation = await getConversationRecord(
    request.user.id,
    request.params.conversationId,
  );
  response.status(200).json({ success: true, conversation });
}

export async function updateConversation(request, response) {
  const conversation = await updateConversationRecord(
    request.user.id,
    request.params.conversationId,
    request.validatedConversation,
  );
  response.status(200).json({ success: true, conversation });
}

export async function deleteConversation(request, response) {
  await deleteConversationRecord(request.user.id, request.params.conversationId);
  response.status(200).json({ success: true, message: 'Conversation deleted successfully.' });
}
