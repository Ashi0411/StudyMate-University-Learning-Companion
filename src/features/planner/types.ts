export type Priority = 'high' | 'medium' | 'low';

export type StudyTask = {
  id: string;
  title: string;
  subject: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  priority: Priority;
  completed: boolean;
};

export type TaskInput = {
  title: string;
  subject: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  priority: Priority;
};

export const priorities: Priority[] = ['high', 'medium', 'low'];
