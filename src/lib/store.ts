import { create } from 'zustand';
import type { TaskWithDetails, ColumnWithTasks } from '@/types';

interface AppState {
  // Modal state
  isCreateTaskOpen: boolean;
  isCreateProjectOpen: boolean;
  selectedTask: TaskWithDetails | null;
  activeColumnId: string | null;

  // Actions
  openCreateTask: (columnId?: string) => void;
  closeCreateTask: () => void;
  openCreateProject: () => void;
  closeCreateProject: () => void;
  selectTask: (task: TaskWithDetails) => void;
  clearSelectedTask: () => void;

  // Optimistic updates
  moveTaskOptimistic: (
    columns: ColumnWithTasks[],
    taskId: string,
    fromColumnId: string,
    toColumnId: string,
    newOrder: number
  ) => ColumnWithTasks[];
}

export const useAppStore = create<AppState>((set) => ({
  isCreateTaskOpen: false,
  isCreateProjectOpen: false,
  selectedTask: null,
  activeColumnId: null,

  openCreateTask: (columnId) =>
    set({ isCreateTaskOpen: true, activeColumnId: columnId || null }),
  closeCreateTask: () =>
    set({ isCreateTaskOpen: false, activeColumnId: null }),
  openCreateProject: () =>
    set({ isCreateProjectOpen: true }),
  closeCreateProject: () =>
    set({ isCreateProjectOpen: false }),
  selectTask: (task) =>
    set({ selectedTask: task }),
  clearSelectedTask: () =>
    set({ selectedTask: null }),

  moveTaskOptimistic: (columns, taskId, fromColumnId, toColumnId, newOrder) => {
    const newColumns = columns.map((col) => ({ ...col, tasks: [...col.tasks] }));

    const fromCol = newColumns.find((c) => c.id === fromColumnId);
    const toCol = newColumns.find((c) => c.id === toColumnId);

    if (!fromCol || !toCol) return columns;

    const taskIndex = fromCol.tasks.findIndex((t) => t.id === taskId);
    if (taskIndex === -1) return columns;

    const [task] = fromCol.tasks.splice(taskIndex, 1);
    task.columnId = toColumnId;
    task.order = newOrder;

    toCol.tasks.splice(newOrder, 0, task);
    toCol.tasks.forEach((t, i) => (t.order = i));

    return newColumns;
  },
}));
