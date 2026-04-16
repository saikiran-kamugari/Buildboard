import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50),
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
});

export const projectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(100),
  description: z.string().max(500).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Invalid color'),
  icon: z.string().min(1),
});

export const taskSchema = z.object({
  title: z.string().min(1, 'Task title is required').max(200),
  description: z.string().max(2000).optional(),
  priority: z.enum(['URGENT', 'HIGH', 'MEDIUM', 'LOW']),
  columnId: z.string().cuid(),
  assigneeId: z.string().cuid().optional().nullable(),
  dueDate: z.string().datetime().optional().nullable(),
  labelIds: z.array(z.string().cuid()).optional(),
});

export const taskMoveSchema = z.object({
  taskId: z.string().cuid(),
  targetColumnId: z.string().cuid(),
  newOrder: z.number().int().min(0),
});

export const columnSchema = z.object({
  name: z.string().min(1, 'Column name is required').max(50),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

export const commentSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty').max(1000),
  taskId: z.string().cuid(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type TaskInput = z.infer<typeof taskSchema>;
export type TaskMoveInput = z.infer<typeof taskMoveSchema>;
