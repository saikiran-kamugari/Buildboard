import { useAppStore } from '@/lib/store';
import type { TaskWithDetails, ColumnWithTasks } from '@/types';

// Reset store between tests
beforeEach(() => {
  useAppStore.setState({
    isCreateTaskOpen: false,
    isCreateProjectOpen: false,
    selectedTask: null,
    activeColumnId: null,
  });
});

const mockTask: TaskWithDetails = {
  id: 'task-1',
  title: 'Test Task',
  description: 'A test task',
  priority: 'MEDIUM',
  order: 0,
  dueDate: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  columnId: 'col-1',
  projectId: 'proj-1',
  assigneeId: null,
  creatorId: 'user-1',
  assignee: null,
  creator: { id: 'user-1', name: 'Test User' },
  labels: [],
  subtasks: [],
  _count: { comments: 0, subtasks: 0 },
};

describe('AppStore', () => {
  describe('Create Task Modal', () => {
    it('opens create task modal without column', () => {
      useAppStore.getState().openCreateTask();
      const state = useAppStore.getState();
      expect(state.isCreateTaskOpen).toBe(true);
      expect(state.activeColumnId).toBeNull();
    });

    it('opens create task modal with specific column', () => {
      useAppStore.getState().openCreateTask('col-1');
      const state = useAppStore.getState();
      expect(state.isCreateTaskOpen).toBe(true);
      expect(state.activeColumnId).toBe('col-1');
    });

    it('closes create task modal and clears column', () => {
      useAppStore.getState().openCreateTask('col-1');
      useAppStore.getState().closeCreateTask();
      const state = useAppStore.getState();
      expect(state.isCreateTaskOpen).toBe(false);
      expect(state.activeColumnId).toBeNull();
    });
  });

  describe('Create Project Modal', () => {
    it('opens and closes create project modal', () => {
      useAppStore.getState().openCreateProject();
      expect(useAppStore.getState().isCreateProjectOpen).toBe(true);

      useAppStore.getState().closeCreateProject();
      expect(useAppStore.getState().isCreateProjectOpen).toBe(false);
    });
  });

  describe('Task Selection', () => {
    it('selects a task', () => {
      useAppStore.getState().selectTask(mockTask);
      expect(useAppStore.getState().selectedTask).toEqual(mockTask);
    });

    it('clears selected task', () => {
      useAppStore.getState().selectTask(mockTask);
      useAppStore.getState().clearSelectedTask();
      expect(useAppStore.getState().selectedTask).toBeNull();
    });
  });

  describe('moveTaskOptimistic', () => {
    const columns: ColumnWithTasks[] = [
      {
        id: 'col-1',
        name: 'To Do',
        order: 0,
        color: '#4c6ef5',
        projectId: 'proj-1',
        tasks: [
          { ...mockTask, id: 'task-1', order: 0, columnId: 'col-1' },
          { ...mockTask, id: 'task-2', order: 1, columnId: 'col-1', title: 'Task 2' },
        ],
      },
      {
        id: 'col-2',
        name: 'In Progress',
        order: 1,
        color: '#fab005',
        projectId: 'proj-1',
        tasks: [
          { ...mockTask, id: 'task-3', order: 0, columnId: 'col-2', title: 'Task 3' },
        ],
      },
    ];

    it('moves task between columns', () => {
      const result = useAppStore.getState().moveTaskOptimistic(
        columns, 'task-1', 'col-1', 'col-2', 1
      );

      // Task removed from source
      const sourceCol = result.find((c) => c.id === 'col-1');
      expect(sourceCol?.tasks.find((t) => t.id === 'task-1')).toBeUndefined();
      expect(sourceCol?.tasks).toHaveLength(1);

      // Task added to target
      const targetCol = result.find((c) => c.id === 'col-2');
      expect(targetCol?.tasks.find((t) => t.id === 'task-1')).toBeDefined();
      expect(targetCol?.tasks).toHaveLength(2);
    });

    it('updates task columnId after move', () => {
      const result = useAppStore.getState().moveTaskOptimistic(
        columns, 'task-1', 'col-1', 'col-2', 0
      );

      const targetCol = result.find((c) => c.id === 'col-2');
      const movedTask = targetCol?.tasks.find((t) => t.id === 'task-1');
      expect(movedTask?.columnId).toBe('col-2');
    });

    it('reorders tasks correctly after move', () => {
      const result = useAppStore.getState().moveTaskOptimistic(
        columns, 'task-1', 'col-1', 'col-2', 0
      );

      const targetCol = result.find((c) => c.id === 'col-2');
      expect(targetCol?.tasks[0].id).toBe('task-1');
      expect(targetCol?.tasks[0].order).toBe(0);
      expect(targetCol?.tasks[1].order).toBe(1);
    });

    it('returns original columns if task not found', () => {
      const result = useAppStore.getState().moveTaskOptimistic(
        columns, 'nonexistent', 'col-1', 'col-2', 0
      );
      expect(result).toEqual(columns);
    });

    it('returns original columns if column not found', () => {
      const result = useAppStore.getState().moveTaskOptimistic(
        columns, 'task-1', 'col-1', 'col-nonexistent', 0
      );
      expect(result).toEqual(columns);
    });
  });
});
