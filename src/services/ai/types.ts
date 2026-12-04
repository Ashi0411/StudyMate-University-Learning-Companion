export type SummaryRequest = {
  text: string;
};

export type ExplanationRequest = {
  text: string;
  language: 'si';
};

export type QuestionRequest = {
  text: string;
};

export type AiUnavailable = {
  status: 'not_connected';
};

export type Summary = {
  summary: string;
};

export type Explanation = {
  explanation: string;
};

export type StudyQuestion = {
  prompt: string;
  choices: string[];
  answerIndex: number;
};

export interface AiClient {
  summarize(request: SummaryRequest): Promise<Summary | AiUnavailable>;
  explain(request: ExplanationRequest): Promise<Explanation | AiUnavailable>;
  generateQuestions(request: QuestionRequest): Promise<StudyQuestion[] | AiUnavailable>;
}
