import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  createMessage as createMessageRecord,
  createConversation as createConversationRecord,
  deleteConversation as deleteConversationRecord,
  getConversation,
  getConversations,
  getMessages,
  updateConversation as updateConversationRecord,
} from "./conversationsApi.js";
import {
  clearStoredConversationId,
  getStoredConversationId,
  setStoredConversationId,
} from "./conversationSelectionStorage.js";

//Redux = Central place to manage and access shared application data.
function getErrorMessage(error, fallback) {
  const message = error?.response?.data?.message;
  return typeof message === "string" ? message : fallback;
}

function getPendingMessageId(requestId) {
  return `pending-${requestId}`;
}

async function getAllMessages(conversationId) {
  const limit = 50;
  const firstPage = await getMessages(conversationId, { page: 1, limit });
  const messages = [...firstPage.messages];

  for (let page = 2; page <= firstPage.pagination.totalPages; page += 1) {
    const result = await getMessages(conversationId, { page, limit });
    messages.push(...result.messages);
  }

  return messages;
}

//fetching conversations from the backend and storing them in the Redux store. The fetchConversations thunk is responsible for making an API call to retrieve the list of conversations
export const fetchConversations = createAsyncThunk(
  "conversations/fetchConversations", //The first argument is a string that represents the action type for this thunk. It is used to identify the action in the Redux store and in the reducers
  async (params = {}, { rejectWithValue }) => {
    //_ is a placeholder for the first argument, which is not used in this case. The second argument is an object that contains the rejectWithValue function, which allows you to return a custom error message if the API call fails
    try {
      const search = typeof params.search === "string" ? params.search.trim() : "";
      const response = await getConversations(search ? { search } : undefined);
      return response.conversations;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(
          error,
          "Unable to load conversations. Please try again.",
        ),
      );
    }
  },
  {
    condition: (params = {}, { getState }) => {
      const state = getState().conversations;
      const search =
        typeof params.search === "string" ? params.search.trim() : "";
      return state.status !== "loading" || state.fetchSearch !== search;
    },
  },
);

export const selectConversation = createAsyncThunk(
  "conversations/selectConversation",
  // The async function that performs the API calls to fetch the conversation and its messages. It takes the conversationId as an argument and uses getState to access the current state of the Redux store. It also uses rejectWithValue to handle errors and return custom error messages
  async (conversationId, { getState, rejectWithValue, requestId }) => {
    try {
      const [conversation, messages] = await Promise.all([
        getConversation(conversationId),
        getAllMessages(conversationId),
      ]);

      const state = getState();
      // If the selectionRequestId in the state matches the requestId of the current thunk execution, it means that this is the latest request to select a conversation. In that case, it checks if there are any messages retrieved. If there are messages, it stores the conversation ID in local storage using setStoredConversationId. If there are no messages, it clears the stored conversation ID using clearStoredConversationId. This ensures that only the latest selected conversation is stored and prevents storing an empty conversation ID
      if (state.conversations.selectionRequestId === requestId) {
        const userId = state.auth.user?.id;
        if (messages.length > 0) {
          setStoredConversationId(userId, conversationId);
        } else {
          clearStoredConversationId(userId);
        }
      }

      return { conversation, messages };
    } catch (error) {
      const state = getState();
      if (
        state.conversations.selectionRequestId === requestId &&
        [403, 404].includes(error?.response?.status)
      ) {
        clearStoredConversationId(state.auth.user?.id, conversationId);
      }
      return rejectWithValue({
        status: error?.response?.status,
        message: getErrorMessage(
          error,
          "Unable to load this conversation. Please try again.",
        ),
      });
    }
  },
  {
    condition: (conversationId, { getState }) => {
      const state = getState();
      if (
        state.auth.sessionStatus !== "authenticated" ||
        state.auth.requestStatus === "pending"
      ) {
        return false;
      }

      const { selectedConversationId, selectedStatus } = state.conversations;
      return !(
        conversationId === selectedConversationId &&
        ["loading", "succeeded"].includes(selectedStatus)
      );
    },
  },
);

export const restoreSelectedConversation = createAsyncThunk(
  "conversations/restoreSelectedConversation",
  async (userId, { dispatch, getState }) => {
    const conversationId = getStoredConversationId(userId);
    if (!conversationId) {
      return null;
    }

    const { conversations } = getState().conversations;
    if (
      !conversations.some((conversation) => conversation._id === conversationId)
    ) {
      clearStoredConversationId(userId, conversationId);
      return null;
    }

    const result = await dispatch(selectConversation(conversationId));
    if (selectConversation.fulfilled.match(result)) {
      if (result.payload.messages.length === 0) {
        dispatch(clearConversationSelection(conversationId));
        return null;
      }
      return conversationId;
    }

    if (result.meta.condition) {
      return null;
    }
    if ([403, 404].includes(result.payload?.status)) {
      clearStoredConversationId(userId, conversationId);
      dispatch(clearConversationSelection(conversationId));
    }
    return null;
  },
  {
    condition: (userId, { getState }) => {
      const state = getState();
      return (
        state.auth.sessionStatus === "authenticated" &&
        state.auth.requestStatus !== "pending" &&
        state.auth.user?.id === userId &&
        state.conversations.status === "succeeded" &&
        state.conversations.restorationStatus !== "loading" &&
        state.conversations.restorationUserId !== userId &&
        !state.conversations.selectedConversationId &&
        !state.conversations.isDraftConversation
      );
    },
  },
);

export const deleteConversation = createAsyncThunk(
  "conversations/deleteConversation",
  async (conversationId, { getState, rejectWithValue }) => {
    try {
      await deleteConversationRecord(conversationId);
      const state = getState();
      if (state.conversations.selectedConversationId === conversationId) {
        clearStoredConversationId(state.auth.user?.id, conversationId);
      }
      return conversationId;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(
          error,
          "Unable to delete this conversation. Please try again.",
        ),
      );
    }
  },
  {
    condition: (conversationId, { getState }) => {
      const storeState = getState();
      const state = storeState.conversations;
      return (
        storeState.auth.sessionStatus === "authenticated" &&
        storeState.auth.requestStatus !== "pending" &&
        state.deletingConversationId === null &&
        state.renamingConversationId === null &&
        state.messageRequests[conversationId]?.status !== "loading"
      );
    },
  },
);

export const renameConversation = createAsyncThunk(
  "conversations/renameConversation",
  async ({ conversationId, title }, { rejectWithValue }) => {
    try {
      return await updateConversationRecord(conversationId, { title });
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(
          error,
          "Unable to rename this conversation. Please try again.",
        ),
      );
    }
  },
  {
    condition: ({ conversationId }, { getState }) => {
      const state = getState();
      return (
        state.auth.sessionStatus === "authenticated" &&
        state.auth.requestStatus !== "pending" &&
        state.conversations.renamingConversationId === null &&
        state.conversations.deletingConversationId === null &&
        state.conversations.messageRequests[conversationId]?.status !==
          "loading"
      );
    },
  },
);

export const sendMessage = createAsyncThunk(
  "conversations/sendMessage",
  async (
    { conversationId, draftVersion, content },
    { getState, rejectWithValue },
  ) => {
    let conversation;
    let assistantMessage;

    try {
      let message;

      if (conversationId) {
        // Existing conversation
        const result = await createMessageRecord(conversationId, content);

        message = result.message;
        assistantMessage = result.assistantMessage;
        conversation = result.conversation;
      } else {
        // New conversation
        conversation = await createConversationRecord();

        try {
          const result = await createMessageRecord(conversation._id, content);

          message = result.message;
          assistantMessage = result.assistantMessage;
          conversation = result.conversation ?? conversation;
        } catch (error) {
          try {
            await deleteConversationRecord(conversation._id);
          } catch (cleanupError) {
            return rejectWithValue(
              `${getErrorMessage(error, "Unable to save your message. Please try again.")} ` +
                `The empty conversation could not be removed: ${getErrorMessage(
                  cleanupError,
                  "please try again later.",
                )}`,
            );
          }

          return rejectWithValue(
            getErrorMessage(
              error,
              "Unable to save your message. Please try again.",
            ),
          );
        }
      }

      const state = getState();

      const isCurrentTarget = conversationId
        ? state.conversations.selectedConversationId === conversationId
        : state.conversations.isDraftConversation &&
          state.conversations.draftConversationVersion === draftVersion;

      const committedConversationId = conversationId || conversation._id;

      if (isCurrentTarget) {
        setStoredConversationId(state.auth.user?.id, committedConversationId);
      }

      return {
        conversationId: committedConversationId,
        conversation,
        message,
        assistantMessage,
        isNewConversation: !conversationId,
        wasCurrentTarget: isCurrentTarget,
      };
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(
          error,
          "Unable to send your message. Please try again.",
        ),
      );
    }
  },
  {
    condition: ({ conversationId, draftVersion }, { getState }) => {
      const storeState = getState();
      const state = storeState.conversations;

      if (
        storeState.auth.sessionStatus !== "authenticated" ||
        storeState.auth.requestStatus === "pending"
      ) {
        return false;
      }

      if (conversationId) {
        return (
          state.selectedConversationId === conversationId &&
          state.selectedStatus === "succeeded" &&
          state.messageRequests[conversationId]?.status !== "loading"
        );
      }

      return (
        state.isDraftConversation &&
        state.draftConversationVersion === draftVersion &&
        state.draftMessageRequest.status !== "loading"
      );
    },
  },
);

const initialState = {
  conversations: [],
  status: "idle",
  fetchSearch: "",
  fetchRequestId: null,
  error: null,
  selectedConversation: null,
  selectedConversationId: null,
  selectedStatus: "idle",
  selectedError: null,
  selectionRequestId: null,
  messages: [],
  messageRequests: {},
  deletingConversationId: null,
  deleteError: null,
  renamingConversationId: null,
  renameErrors: {},
  isDraftConversation: false,
  draftConversationVersion: 0,
  draftMessageRequest: { status: "idle", error: null },
  restorationStatus: "idle",
  restorationUserId: null,
};

const conversationsSlice = createSlice({
  name: "conversations",
  initialState,
  reducers: {
    startNewConversation(state) {
      state.isDraftConversation = true;
      state.draftConversationVersion += 1;
      state.draftMessageRequest = { status: "idle", error: null };
      state.selectedConversation = null;
      state.selectedConversationId = null;
      state.selectedStatus = "succeeded";
      state.selectedError = null;
      state.selectionRequestId = null;
      state.messages = [];
    },
    clearConversationSelection(state, action) {
      if (state.isDraftConversation) {
        return;
      }
      if (action.payload && state.selectedConversationId !== action.payload) {
        return;
      }
      state.selectedConversation = null;
      state.selectedConversationId = null;
      state.selectedStatus = "idle";
      state.selectedError = null;
      state.selectionRequestId = null;
      state.messages = [];
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchConversations.pending, (state, action) => {
        const search =
          typeof action.meta.arg?.search === "string"
            ? action.meta.arg.search.trim()
            : "";
        state.conversations = [];
        state.status = "loading";
        state.error = null;
        state.fetchSearch = search;
        state.fetchRequestId = action.meta.requestId;
      })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        if (state.fetchRequestId !== action.meta.requestId) {
          return;
        }
        state.conversations = action.payload;
        state.status = "succeeded";
        state.fetchRequestId = null;
      })
      .addCase(fetchConversations.rejected, (state, action) => {
        if (state.fetchRequestId !== action.meta.requestId) {
          return;
        }
        state.status = "failed";
        state.error =
          action.payload || "Unable to load conversations. Please try again.";
        state.fetchRequestId = null;
      })
      .addCase(selectConversation.pending, (state, action) => {
        state.selectedConversationId = action.meta.arg;
        state.selectedConversation =
          state.conversations.find((item) => item._id === action.meta.arg) ||
          null;
        state.isDraftConversation = false;
        state.selectedStatus = "loading";
        state.selectedError = null;
        state.selectionRequestId = action.meta.requestId;
        state.messages = [];
      })
      .addCase(selectConversation.fulfilled, (state, action) => {
        if (state.selectionRequestId !== action.meta.requestId) {
          return;
        }
        state.selectedConversation = action.payload.conversation;
        state.selectedStatus = "succeeded";
        state.selectedError = null;
        state.selectionRequestId = null;
        state.messages = action.payload.messages;
      })
      .addCase(selectConversation.rejected, (state, action) => {
        if (state.selectionRequestId !== action.meta.requestId) {
          return;
        }
        state.selectedStatus = "failed";
        state.selectedError =
          action.payload?.message ||
          "Unable to load this conversation. Please try again.";
        state.selectionRequestId = null;
      })
      .addCase(restoreSelectedConversation.pending, (state, action) => {
        state.restorationStatus = "loading";
        state.restorationUserId = action.meta.arg;
      })
      .addCase(restoreSelectedConversation.fulfilled, (state) => {
        state.restorationStatus = "succeeded";
      })
      .addCase(restoreSelectedConversation.rejected, (state) => {
        state.restorationStatus = "failed";
      })
      .addCase(deleteConversation.pending, (state, action) => {
        state.deletingConversationId = action.meta.arg;
        state.deleteError = null;
      })
      .addCase(deleteConversation.fulfilled, (state, action) => {
        const conversationId = action.payload;
        state.conversations = state.conversations.filter(
          (item) => item._id !== conversationId,
        );
        state.deletingConversationId = null;
        state.deleteError = null;
        if (state.selectedConversationId === conversationId) {
          state.selectedConversation = null;
          state.selectedConversationId = null;
          state.isDraftConversation = false;
          state.selectedStatus = "idle";
          state.selectedError = null;
          state.selectionRequestId = null;
          state.messages = [];
        }
        delete state.messageRequests[conversationId];
      })
      .addCase(deleteConversation.rejected, (state, action) => {
        state.deletingConversationId = null;
        state.deleteError =
          action.payload ||
          "Unable to delete this conversation. Please try again.";
      })
      .addCase(renameConversation.pending, (state, action) => {
        state.renamingConversationId = action.meta.arg.conversationId;
        delete state.renameErrors[action.meta.arg.conversationId];
      })
      .addCase(renameConversation.fulfilled, (state, action) => {
        const conversation = action.payload;
        state.conversations = state.conversations.map((item) =>
          item._id === conversation._id ? conversation : item,
        );
        if (state.selectedConversationId === conversation._id) {
          state.selectedConversation = conversation;
        }
        state.renamingConversationId = null;
      })
      .addCase(renameConversation.rejected, (state, action) => {
        const conversationId = action.meta.arg.conversationId;
        state.renamingConversationId = null;
        state.renameErrors[conversationId] =
          action.payload ||
          "Unable to rename this conversation. Please try again.";
      })
      .addCase(sendMessage.pending, (state, action) => {
        const { conversationId } = action.meta.arg;
        const pendingMessageId = getPendingMessageId(action.meta.requestId);
        if (conversationId) {
          state.messageRequests[conversationId] = {
            status: "loading",
            error: null,
          };
        } else {
          state.draftMessageRequest = { status: "loading", error: null };
        }
        state.messages.push({
          _id: pendingMessageId,
          role: "user",
          content: action.meta.arg.content,
        });
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        const {
          conversationId,
          conversation,
          isNewConversation,
          message,
          assistantMessage,
          wasCurrentTarget,
        } = action.payload;

        const newMessages = assistantMessage
          ? [message, assistantMessage]
          : [message];

        const latestMessage = assistantMessage || message;

        if (isNewConversation) {
          const committedConversation = {
            ...conversation,
            ...(latestMessage.createdAt
              ? { updatedAt: latestMessage.createdAt }
              : {}),
          };

          state.conversations = [
            committedConversation,
            ...state.conversations.filter(
              (item) => item._id !== conversationId,
            ),
          ];

          state.conversations.sort(
            (first, second) =>
              Date.parse(second.updatedAt) - Date.parse(first.updatedAt),
          );

          state.status = "succeeded";
          state.error = null;

          state.messageRequests[conversationId] = {
            status: "succeeded",
            error: null,
          };

          state.draftMessageRequest = {
            status: "succeeded",
            error: null,
          };

          if (
            wasCurrentTarget &&
            state.isDraftConversation &&
            state.draftConversationVersion === action.meta.arg.draftVersion
          ) {
            state.isDraftConversation = false;
            state.selectedConversation = committedConversation;
            state.selectedConversationId = conversationId;
            state.selectedStatus = "succeeded";
            state.selectedError = null;
            state.selectionRequestId = null;
            state.messages = newMessages;
          }

          return;
        }

        if (!state.conversations.some((item) => item._id === conversationId)) {
          return;
        }

        state.messageRequests[conversationId] = {
          status: "succeeded",
          error: null,
        };

        if (state.selectedConversationId === conversationId) {
          const pendingMessageId = getPendingMessageId(action.meta.requestId);
          state.messages = state.messages.filter(
            (item) => item._id !== pendingMessageId,
          );
          for (const newMessage of newMessages) {
            if (!state.messages.some((item) => item._id === newMessage._id)) {
              state.messages.push(newMessage);
            }
          }
        }

        const existingConversation = state.conversations.find(
          (item) => item._id === conversationId,
        );

        if (existingConversation && conversation) {
          Object.assign(existingConversation, conversation);
        }

        if (existingConversation && latestMessage.createdAt) {
          existingConversation.updatedAt = latestMessage.createdAt;

          state.conversations.sort(
            (first, second) =>
              Date.parse(second.updatedAt) - Date.parse(first.updatedAt),
          );
        }

        if (state.selectedConversationId === conversationId && conversation) {
          state.selectedConversation = {
            ...state.selectedConversation,
            ...conversation,
          };
        }
      })
      .addCase(sendMessage.rejected, (state, action) => {
        const conversationId = action.meta.arg.conversationId;
        const pendingMessageId = getPendingMessageId(action.meta.requestId);
        state.messages = state.messages.filter(
          (item) => item._id !== pendingMessageId,
        );
        if (!conversationId) {
          state.draftMessageRequest = {
            status: "failed",
            error:
              action.payload ||
              "Unable to send your message. Please try again.",
          };
          return;
        }
        if (!state.conversations.some((item) => item._id === conversationId)) {
          return;
        }
        state.messageRequests[conversationId] = {
          status: "failed",
          error:
            action.payload || "Unable to send your message. Please try again.",
        };
      })
      .addCase("auth/logout/fulfilled", () => initialState)
      .addCase("auth/logout/rejected", () => initialState);
  },
});

export const { clearConversationSelection, startNewConversation } =
  conversationsSlice.actions;

export default conversationsSlice.reducer;
