'use client';

import { useState, useRef } from 'react';
import { Plus, MoreHorizontal } from 'lucide-react';
import { cn, getPriorityConfig } from '@/lib/utils';
import { TaskCard } from './TaskCard';
import type { ColumnWithTasks, TaskWithDetails } from '@/types';

interface KanbanColumnProps {
  column: ColumnWithTasks;
  onAddTask: () => void;
  onTaskClick: (task: TaskWithDetails) => void;
  onMoveTask: (taskId: string, fromColumnId: string, toColumnId: string, newOrder: number) => void;
}

export function KanbanColumn({ column, onAddTask, onTaskClick, onMoveTask }: KanbanColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const columnRef = useRef<HTMLDivElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    // Only set false if we're leaving the column entirely
    if (columnRef.current && !columnRef.current.contains(e.relatedTarget as Node)) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const taskId = e.dataTransfer.getData('taskId');
    const fromColumnId = e.dataTransfer.getData('fromColumnId');

    if (taskId && fromColumnId) {
      const newOrder = column.tasks.length;
      onMoveTask(taskId, fromColumnId, column.id, newOrder);
    }
  };

  return (
    <div
      ref={columnRef}
      className={cn(
        'flex flex-col w-[320px] flex-shrink-0 rounded-2xl transition-colors duration-200',
        isDragOver ? 'bg-brand-50/50' : 'bg-surface-50/80'
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Column header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{ background: column.color }}
          />
          <h3 className="text-sm font-semibold text-surface-700">
            {column.name}
          </h3>
          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-surface-200 text-[11px] font-medium text-surface-500">
            {column.tasks.length}
          </span>
        </div>
        <div className="flex items-center gap-0.5">
          <button
            onClick={onAddTask}
            className="p-1 rounded-md text-surface-400 hover:text-surface-600 hover:bg-surface-200 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button className="p-1 rounded-md text-surface-400 hover:text-surface-600 hover:bg-surface-200 transition-colors">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tasks list */}
      <div className="flex-1 overflow-y-auto kanban-column px-3 pb-3 space-y-2.5 min-h-[200px]">
        {column.tasks.map((task, index) => (
          <TaskCard
            key={task.id}
            task={task}
            onClick={() => onTaskClick(task)}
            onMoveTask={onMoveTask}
          />
        ))}

        {column.tasks.length === 0 && (
          <button
            onClick={onAddTask}
            className={cn(
              'w-full py-8 rounded-xl border-2 border-dashed transition-colors text-sm text-surface-400',
              isDragOver
                ? 'border-brand-300 bg-brand-50/50 text-brand-500'
                : 'border-surface-200 hover:border-surface-300 hover:text-surface-500'
            )}
          >
            {isDragOver ? 'Drop here' : '+ Add task'}
          </button>
        )}
      </div>
    </div>
  );
}
