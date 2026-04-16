'use client';

import { useState } from 'react';
import { MessageSquare, CheckSquare, Calendar, GripVertical } from 'lucide-react';
import { cn, getPriorityConfig, formatDate } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import type { TaskWithDetails } from '@/types';

interface TaskCardProps {
  task: TaskWithDetails;
  onClick: () => void;
  onMoveTask: (taskId: string, fromColumnId: string, toColumnId: string, newOrder: number) => void;
}

export function TaskCard({ task, onClick, onMoveTask }: TaskCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const priority = getPriorityConfig(task.priority);
  const completedSubtasks = task.subtasks?.filter((s) => s.completed).length ?? 0;
  const totalSubtasks = task.subtasks?.length ?? 0;

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('taskId', task.id);
    e.dataTransfer.setData('fromColumnId', task.columnId);
    e.dataTransfer.effectAllowed = 'move';
    setIsDragging(true);

    // Create a minimal drag image
    const ghost = document.createElement('div');
    ghost.className = 'bg-white rounded-xl shadow-lg p-3 text-sm font-medium max-w-[280px]';
    ghost.textContent = task.title;
    ghost.style.position = 'fixed';
    ghost.style.top = '-1000px';
    document.body.appendChild(ghost);
    e.dataTransfer.setDragImage(ghost, 20, 20);
    setTimeout(() => document.body.removeChild(ghost), 0);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={onClick}
      className={cn(
        'task-card group relative bg-white rounded-xl border border-surface-200 p-3.5 cursor-pointer',
        'hover:border-surface-300',
        isDragging && 'opacity-40 scale-95'
      )}
    >
      {/* Drag handle */}
      <div className="absolute left-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
        <GripVertical className="w-3.5 h-3.5 text-surface-300" />
      </div>

      {/* Labels */}
      {task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2.5">
          {task.labels.map(({ label }) => (
            <Badge key={label.id} color={label.color} variant="outline">
              {label.name}
            </Badge>
          ))}
        </div>
      )}

      {/* Title */}
      <p className="text-sm font-medium text-surface-800 leading-snug mb-2 pr-2">
        {task.title}
      </p>

      {/* Priority */}
      <div className="flex items-center gap-1.5 mb-3">
        <span className="text-xs">{priority.icon}</span>
        <span className={cn('text-[11px] font-medium', priority.text)}>
          {priority.label}
        </span>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-surface-400">
          {/* Due date */}
          {task.dueDate && (
            <span className="flex items-center gap-1 text-[11px]">
              <Calendar className="w-3 h-3" />
              {formatDate(task.dueDate)}
            </span>
          )}

          {/* Comments count */}
          {task._count.comments > 0 && (
            <span className="flex items-center gap-1 text-[11px]">
              <MessageSquare className="w-3 h-3" />
              {task._count.comments}
            </span>
          )}

          {/* Subtasks */}
          {totalSubtasks > 0 && (
            <span className="flex items-center gap-1 text-[11px]">
              <CheckSquare className="w-3 h-3" />
              {completedSubtasks}/{totalSubtasks}
            </span>
          )}
        </div>

        {/* Assignee */}
        {task.assignee && (
          <Avatar name={task.assignee.name} src={task.assignee.avatarUrl} size="xs" />
        )}
      </div>
    </div>
  );
}
