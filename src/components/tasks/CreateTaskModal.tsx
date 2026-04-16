'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn, getPriorityConfig } from '@/lib/utils';
import apiClient from '@/lib/api-client';
import { toast } from 'sonner';
import type { ColumnWithTasks } from '@/types';
import { Priority } from '@prisma/client';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
  columns: ColumnWithTasks[];
  defaultColumnId: string;
  projectId: string;
}

const priorities: Priority[] = ['URGENT', 'HIGH', 'MEDIUM', 'LOW'];

export function CreateTaskModal({ isOpen, onClose, onCreated, columns, defaultColumnId, projectId }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [columnId, setColumnId] = useState(defaultColumnId);
  const [loading, setLoading] = useState(false);

  // Reset column when default changes
  if (defaultColumnId && columnId !== defaultColumnId && !isOpen) {
    setColumnId(defaultColumnId);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      await apiClient.post('/api/tasks', {
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        columnId,
      });
      toast.success('Task created!');
      setTitle('');
      setDescription('');
      setPriority('MEDIUM');
      onCreated();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create task" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="task-title"
          label="Title"
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          autoFocus
        />

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-surface-700">Description</label>
          <textarea
            className="w-full px-3.5 py-2.5 rounded-lg border border-surface-200 bg-white text-sm text-surface-900 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 resize-none"
            rows={3}
            placeholder="Add details, links, or context..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* Column selector */}
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-surface-700">Status</label>
          <div className="flex flex-wrap gap-2">
            {columns.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => setColumnId(col.id)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                  columnId === col.id
                    ? 'border-brand-200 bg-brand-50 text-brand-700'
                    : 'border-surface-200 bg-white text-surface-600 hover:border-surface-300'
                )}
              >
                <div className="w-2 h-2 rounded-full" style={{ background: col.color }} />
                {col.name}
              </button>
            ))}
          </div>
        </div>

        {/* Priority */}
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-surface-700">Priority</label>
          <div className="flex gap-2">
            {priorities.map((p) => {
              const config = getPriorityConfig(p);
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                    priority === p
                      ? 'border-brand-200 bg-brand-50 text-brand-700'
                      : 'border-surface-200 bg-white text-surface-600 hover:border-surface-300'
                  )}
                >
                  <span>{config.icon}</span>
                  {config.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Create task
          </Button>
        </div>
      </form>
    </Modal>
  );
}
