import { create } from 'zustand';
import { Message, Pose } from '@/types';
import { logDebug, logInfo } from '@/lib/clientLogger';

interface StreamingState {
  speech: string;
  codeBlock: string;
  pose: Pose;
}

interface AppState {
  messages: Message[];
  streamingResponse: StreamingState | null;
  lastCodeBlock: string;
  isStreaming: boolean;
  error: string | null;

  addMessage: (message: Message) => void;
  updateStreamingResponse: (chunk: Partial<StreamingState>) => void;
  finishStreaming: () => void;
  clearLastCodeBlock: () => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  resetChat: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  messages: [],
  streamingResponse: null,
  lastCodeBlock: '',
  isStreaming: false,
  error: null,

  addMessage: (message) => {
    logDebug('Store: addMessage', { role: message.role, length: message.content.length });
    set((state) => ({ messages: [...state.messages, message] }));
  },

  updateStreamingResponse: (chunk) =>
    set((state) => {
      if (!state.streamingResponse) {
        logInfo('Store: streamingResponse initialized', {
          speech: chunk.speech?.slice(0, 100),
          codeBlock: chunk.codeBlock?.slice(0, 100),
          pose: chunk.pose,
        });
        return {
          streamingResponse: {
            speech: chunk.speech ?? '',
            codeBlock: chunk.codeBlock ?? '',
            pose: chunk.pose ?? 'idle',
          },
          isStreaming: true,
        };
      }
      logDebug('Store: updateStreamingResponse', {
        speech: chunk.speech?.slice(0, 50),
        pose: chunk.pose,
        hasCodeBlock: !!chunk.codeBlock,
      });
      return {
        streamingResponse: {
          speech: chunk.speech ?? state.streamingResponse.speech,
          codeBlock: chunk.codeBlock ?? state.streamingResponse.codeBlock,
          pose: chunk.pose ?? state.streamingResponse.pose,
        },
      };
    }),

  finishStreaming: () =>
    set((state) => {
      if (!state.streamingResponse) return state;
      const newMessage: Message = {
        role: 'assistant',
        content: state.streamingResponse.speech,
      };
      logInfo('Store: finishStreaming', {
        speechLength: newMessage.content.length,
        codeBlockLength: state.streamingResponse.codeBlock.length,
        pose: state.streamingResponse.pose,
      });
      return {
        messages: [...state.messages, newMessage],
        streamingResponse: null,
        isStreaming: false,
        lastCodeBlock: state.streamingResponse.codeBlock,
      };
    }),

  clearLastCodeBlock: () => set({ lastCodeBlock: '' }),

  setError: (error) => {
    logDebug('Store: setError', { error });
    set({ error, isStreaming: false });
  },

  clearError: () => set({ error: null }),

  resetChat: () =>
    set({
      messages: [],
      streamingResponse: null,
      lastCodeBlock: '',
      isStreaming: false,
      error: null,
    }),
}));
