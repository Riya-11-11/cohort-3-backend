import apiClient from "../../shared/api/axios.js";
//apiClient is the centralozed HTTP client

export async function getConversations(params) {
  const response = await apiClient.get("/conversations", { params });
  return response.data;
}

export async function createConversation(values = {}) {
  const response = await apiClient.post("/conversations", values);
  return response.data.conversation;
}

export async function getConversation(conversationId) {
  const response = await apiClient.get(`/conversations/${conversationId}`);
  return response.data.conversation;
}

export async function getMessages(conversationId, params) {
  const response = await apiClient.get(
    `/conversations/${conversationId}/messages`,
    { params },
  );
  return response.data;
}

export async function createMessage(conversationId, content) {
  const response = await apiClient.post(
    `/conversations/${conversationId}/messages`,
    { content },
  );

  return {
    message: response.data.message,
    assistantMessage: response.data.assistantMessage,
    conversation: response.data.conversation,
  };
}

export async function updateConversation(conversationId, values) {
  const response = await apiClient.patch(
    `/conversations/${conversationId}`,
    values,
  );
  return response.data.conversation;
}

export async function deleteConversation(conversationId) {
  const response = await apiClient.delete(`/conversations/${conversationId}`);
  return response.data;
}
