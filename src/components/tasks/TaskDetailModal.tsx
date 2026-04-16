'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { cn, getPriorityConfig, formatDate } from '@/lib/utils';
import {
  Calendar, MessageSquare, CheckSquare, Trash2, Edit3, Save, X,
} from 'lucide-react';
import apiClient from '@/lib/api-client';
import { toast } from 'sonner';
import type { TaskWithDetails } from '@/types';
import { Priority } from '@prisma/client';

interface Props {
  task: TaskWithDetails;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

const priorities: Priority[] = ['URGENT', 'HIGH', 'MEDIUM', 'LOW'];

export function TaskDetailModal({ task, isOpen, onClose, onUpdated }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [priority, setPriority] = useState(task.priority);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const priorityConfig = getPriorityConfig(task.priority);

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiClient.put(`/api/tasks/${task.id}`, {
        title,
        description: description || null,
        priority,
      });
      toast.success('Task updated');
      setIsEditing(false);
      onUpdated();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    setDeleting(true);
    try {
      await apiClient.delete(`/api/tasks/${task.id}`);
      toast.success('Task deleted');
      onClose();
      onUpdated();
    } catch {
      toast.error('Failed to delete task');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <div className="space-y-6">
        {/* Header with actions */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            {isEditing ? (
              <input
                className="w-full text-xl font-bold text-surface-900 border-b-2 border-brand-500 focus:outline-none pb-1 bg-transparent"
                style={{ fontFamily: 'var(--font-cabinet)' }}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
              />
            ) : (
              <h2
                className="text-xl font-bold text-surface-900"
                style={{ fontFamily: 'var(--font-cabinet)' }}
              >
                {task.title}
              </h2>
            )}

            {/* Labels */}
            {task.labels.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {task.labels.map(({ label }) => (
                  <Badge key={label.id} color={label.color} variant="outline">
                    {label.name}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 ml-4">
            {isEditing ? (
              <>
                <Button size="sm" onClick={handleSave} loading={saving}>
                  <Save className="w-3.5 h-3.5" />
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setIsEditing(false);
                    setTitle(task.title);
                    setDescription(task.description || '');
                    setPriority(task.priority);
                  }}
                >
                  <X className="w-3.5 h-3.5" />
                </Button>
              </>
            ) : (
              <>
                <Button size="sm" variant="ghost" onClick={() => setIsEditing(true)}>
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit
                </Button>
                <Button size="sm" variant="ghost" onClick={handleDelete} loading={deleting}>
                  <Trash2 className="w-3.5 h-3.5 text-danger-500" />
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Meta info */}
        <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-surface-50 border border-surface-100">
          <div>
            <span className="text-xs font-medium text-surface-400 uppercase tracking-wider">Priority</span>
            {isEditing ? (
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {priorities.map((p) => {
                  const cfg = getPriorityConfig(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={cn(
                        'flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border transition-all',
                        priority === p
                          ? 'border-brand-300 bg-brand-50 text-brand-700'
                          : 'border-surface-200 text-surface-500 hover:border-surface-300'
                      )}
                    >
                      {cfg.icon} {cfg.label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 mt-1.5">
                <span>{priorityConfig.icon}</span>
                <span className={cn('text-sm font-medium', priorityConfig.text)}>
                  {priorityConfig.label}
                </span>
              </div>
            )}
          </div>

          <div>
            <span className="text-xs font-medium text-surface-400 uppercase tracking-wider">Assignee</span>
            <div className="mt-1.5">
              {task.assignee ? (
                <div className="flex items-center gap-2">
                  <Avatar name={task.assignee.name} src={task.assignee.avatarUrl} size="sm" />
                  <span className="text-sm font-medium text-surface-700">{task.assignee.name}</span>
                </div>
              ) : (
                <span className="text-sm text-surface-400">Unassigned</span>
              )}
            </div>
          </div>

          {task.dueDate && (
            <div>
              <span className="text-xs font-medium text-surface-400 uppercase tracking-wider">Due date</span>
              <div className="flex items-center gap-1.5 mt-1.5">
                <Calendar className="w-3.5 h-3.5 text-surface-400" />
                <span className="text-sm text-surface-700">{formatDate(task.dueDate)}</span>
              </div>
            </div>
          )}

          <div>
            <span className="text-xs font-medium text-surface-400 uppercase tracking-wider">Created by</span>
            <div className="mt-1.5">
              <span className="text-sm text-surface-700">{task.creator.name}</span>
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <h4 className="text-sm font-semibold text-surface-700 mb-2">Description</h4>
          {isEditing ? (
            <textarea
              className="w-full px-3.5 py-2.5 rounded-lg border border-surface-200 bg-white text-sm text-surface-700 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 resize-none"
              rows={4}
              placeholder="Add a description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          ) : (
            <p className="text-sm text-surface-600 leading-relaxed">
              {task.description || 'No description provided.'}
            </p>
          )}
        </div>

        {/* Subtasks */}
        {task.subtasks && task.subtasks.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-surface-700 mb-2 flex items-center gap-2">
              <CheckSquare className="w-4 h-4" />
              Subtasks
              <span className="text-xs font-normal text-surface-400">
                ({task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length})
              </span>
            </h4>
            <div className="space-y-1.5">
              {task.subtasks.map((subtask) => (
                <div
                  key={subtask.id}
                  className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-surface-50 transition-colors"
                >
                  <div
                    className={cn(
                      'w-4 h-4 rounded border-2 flex items-center justify-center transition-colors',
                      subtask.completed
                        ? 'bg-success-500 border-success-500'
                        : 'border-surface-300'
                    )}
                  >
                    {subtask.completed && (
                      <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className={cn('text-sm', subtask.completed && 'line-through text-surface-400')}>
                    {subtask.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Activity footer */}
        <div className="pt-4 border-t border-surface-100">
          <div className="flex items-center gap-2 text-xs text-surface-400">
            <span>Created {formatDate(task.createdAt)}</span>
            <span>·</span>
            <span>Updated {formatDate(task.updatedAt)}</span>
            {task._count.comments > 0 && (
              <>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <MessageSquare className="w-3 h-3" />
                  {task._count.comments} comment{task._count.comments !== 1 ? 's' : ''}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
