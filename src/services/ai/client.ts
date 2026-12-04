import type { AiClient } from './types';

const notConnected = { status: 'not_connected' } as const;

export const aiClient: AiClient = {
  summarize() {
    return Promise.resolve(notConnected);
  },
  explain() {
    return Promise.resolve(notConnected);
  },
  generateQuestions() {
    return Promise.resolve(notConnected);
  },
};
