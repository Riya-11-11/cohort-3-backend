import {
  createMessage as createMessageRecord,
  getMessages as getMessageRecords,
} from '../services/message.service.js';

export async function createMessage(request, response) {
  const message = await createMessageRecord(
    request.user.id, // User ID comes from authentication
    request.params.conversationId,
    request.validatedMessage.content,
  );
  response.status(201).json({ success: true, message });
}

export async function getMessages(request, response) {
  const result = await getMessageRecords(
    request.user.id,
    request.params.conversationId,
    request.validatedPagination,
  );
  response.status(200).json({ success: true, ...result });
}
