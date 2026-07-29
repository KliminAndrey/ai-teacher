import { z } from 'zod';

export const TeacherResponseSchema = z.object({
  pose: z.enum(['idle', 'thinking', 'pointing']),
  speech: z.string(),
  codeBlock: z.string().optional(),
});

export type TeacherResponse = z.infer<typeof TeacherResponseSchema>;
