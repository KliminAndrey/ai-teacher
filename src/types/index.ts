export type Pose = 'idle' | 'thinking' | 'pointing';

export type Message = {
  role: 'user' | 'assistant';
  content: string;
};

export type TeacherResponse = {
  pose: Pose;
  speech: string;
  codeBlock?: string;
};
