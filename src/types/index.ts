import { Priority, Role } from '@prisma/client';

// Extend next-auth types
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      image?: string | null;
    };
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
  }
}

// Application types
export interface ProjectWithDetails {
  id: string;
  name: string;
  description: string | null;
  color: string;
  icon: string;
  createdAt: Date;
  updatedAt: Date;
  ownerId: string;
  owner: { id: string; name: string; email: string; avatarUrl: string | null };
  members: MemberWithUser[];
  columns: ColumnWithTasks[];
  _count: { tasks: number };
}

export interface ColumnWithTasks {
  id: string;
  name: string;
  order: number;
  color: string;
  projectId: string;
  tasks: TaskWithDetails[];
}

export interface TaskWithDetails {
  id: string;
  title: string;
  description: string | null;
  priority: Priority;
  order: number;
  dueDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
  columnId: string;
  projectId: string;
  assigneeId: string | null;
  creatorId: string;
  assignee: { id: string; name: string; avatarUrl: string | null } | null;
  creator: { id: string; name: string };
  labels: { label: { id: string; name: string; color: string } }[];
  subtasks: { id: string; title: string; completed: boolean; order: number }[];
  _count: { comments: number; subtasks: number };
}

export interface MemberWithUser {
  id: string;
  role: Role;
  user: { id: string; name: string; email: string; avatarUrl: string | null };
}

export type TaskFormData = {
  title: string;
  description?: string;
  priority: Priority;
  columnId: string;
  assigneeId?: string;
  dueDate?: string;
  labelIds?: string[];
};

export type ProjectFormData = {
  name: string;
  description?: string;
  color: string;
  icon: string;
};
