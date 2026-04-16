'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Plus, ArrowLeft, Search, Filter } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { KanbanColumn } from '@/components/tasks/KanbanColumn';
import { CreateTaskModal } from '@/components/tasks/CreateTaskModal';
import { TaskDetailModal } from '@/components/tasks/TaskDetailModal';
import { useAppStore } from '@/lib/store';
import apiClient from '@/lib/api-client';
import type { ProjectWithDetails, ColumnWithTasks, TaskWithDetails } from '@/types';
import { toast } from 'sonner';
import Link from 'next/link';

export default function ProjectBoardPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<ProjectWithDetails | null>(null);
  const [columns, setColumns] = useState<ColumnWithTasks[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const {
    isCreateTaskOpen, activeColumnId, openCreateTask, closeCreateTask,
    selectedTask, selectTask, clearSelectedTask,
  } = useAppStore();

  const fetchProject = useCallback(async () => {
    try {
      const data = await apiClient.get<ProjectWithDetails>(`/api/projects/${projectId}`);
      setProject(data);
      setColumns(data.columns);
    } catch {
      toast.error('Failed to load project');
      router.push('/projects');
    } finally {
      setLoading(false);
    }
  }, [projectId, router]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  const handleTaskCreated = () => {
    closeCreateTask();
    fetchProject();
  };

  const handleTaskClick = (task: TaskWithDetails) => {
    selectTask(task);
  };

  const handleMoveTask = async (taskId: string, fromColumnId: string, toColumnId: string, newOrder: number) => {
    // Optimistic update
    const prevColumns = [...columns];
    const newColumns = columns.map((col) => ({
      ...col,
      tasks: [...col.tasks],
    }));

    const fromCol = newColumns.find((c) => c.id === fromColumnId);
    const toCol = newColumns.find((c) => c.id === toColumnId);

    if (fromCol && toCol) {
      const taskIndex = fromCol.tasks.findIndex((t) => t.id === taskId);
      if (taskIndex !== -1) {
        const [task] = fromCol.tasks.splice(taskIndex, 1);
        task.columnId = toColumnId;
        toCol.tasks.splice(newOrder, 0, task);
        toCol.tasks.forEach((t, i) => (t.order = i));
        if (fromColumnId !== toColumnId) {
          fromCol.tasks.forEach((t, i) => (t.order = i));
        }
        setColumns(newColumns);
      }
    }

    try {
      await apiClient.patch('/api/tasks', {
        taskId,
        targetColumnId: toColumnId,
        newOrder,
      });
    } catch {
      setColumns(prevColumns);
      toast.error('Failed to move task');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!project) return null;

  // Filter tasks by search query
  const filteredColumns = columns.map((col) => ({
    ...col,
    tasks: searchQuery
      ? col.tasks.filter((t) =>
          t.title.toLowerCase().includes(searchQuery.toLowerCase())
        )
      : col.tasks,
  }));

  return (
    <div className="h-full flex flex-col page-transition">
      {/* Header */}
      <div className="px-8 py-5 border-b border-surface-200 bg-white/80 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/projects"
              className="p-1.5 rounded-lg text-surface-400 hover:text-surface-600 hover:bg-surface-100 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2.5">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ background: `${project.color}20` }}
                >
                  <div className="w-3 h-3 rounded-sm" style={{ background: project.color }} />
                </div>
                <h1
                  className="text-xl font-bold text-surface-900"
                  style={{ fontFamily: 'var(--font-cabinet)' }}
                >
                  {project.name}
                </h1>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 w-56 pl-9 pr-3 rounded-lg border border-surface-200 bg-surface-50 text-sm placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
            </div>

            {/* Members */}
            <div className="flex -space-x-1.5 ml-2">
              {project.members.slice(0, 4).map((m) => (
                <Avatar key={m.id} name={m.user.name} src={m.user.avatarUrl} size="sm" />
              ))}
            </div>

            <Button size="sm" onClick={() => openCreateTask()}>
              <Plus className="w-3.5 h-3.5" />
              Add task
            </Button>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto p-6">
        <div className="flex gap-5 h-full min-w-max">
          {filteredColumns.map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              onAddTask={() => openCreateTask(column.id)}
              onTaskClick={handleTaskClick}
              onMoveTask={handleMoveTask}
            />
          ))}
        </div>
      </div>

      {/* Modals */}
      <CreateTaskModal
        isOpen={isCreateTaskOpen}
        onClose={closeCreateTask}
        onCreated={handleTaskCreated}
        columns={columns}
        defaultColumnId={activeColumnId || columns[0]?.id}
        projectId={projectId}
      />

      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          isOpen={!!selectedTask}
          onClose={clearSelectedTask}
          onUpdated={fetchProject}
        />
      )}
    </div>
  );
}
