'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PROJECT_COLORS, PROJECT_ICONS, cn } from '@/lib/utils';
import apiClient from '@/lib/api-client';
import { toast } from 'sonner';
import { FolderKanban, Globe, Zap, Star, Heart, Briefcase, Code, Smartphone, Monitor, Rocket, Target, Flag } from 'lucide-react';

const iconComponents: Record<string, any> = {
  folder: FolderKanban, globe: Globe, zap: Zap, star: Star, heart: Heart,
  briefcase: Briefcase, code: Code, smartphone: Smartphone, monitor: Monitor,
  rocket: Rocket, target: Target, flag: Flag,
};

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function CreateProjectModal({ isOpen, onClose, onCreated }: Props) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(PROJECT_COLORS[0]);
  const [icon, setIcon] = useState('folder');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      await apiClient.post('/api/projects', { name, description, color, icon });
      toast.success('Project created!');
      setName('');
      setDescription('');
      setColor(PROJECT_COLORS[0]);
      setIcon('folder');
      onCreated();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New project" description="Create a new project to organize your tasks">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          id="project-name"
          label="Project name"
          placeholder="e.g. Website Redesign"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          autoFocus
        />

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-surface-700">Description</label>
          <textarea
            className="w-full px-3.5 py-2.5 rounded-lg border border-surface-200 bg-white text-sm text-surface-900 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 resize-none"
            rows={3}
            placeholder="What's this project about?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* Color picker */}
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-surface-700">Color</label>
          <div className="flex flex-wrap gap-2">
            {PROJECT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={cn(
                  'w-8 h-8 rounded-lg transition-all',
                  color === c ? 'ring-2 ring-offset-2 ring-brand-500 scale-110' : 'hover:scale-105'
                )}
                style={{ background: c }}
              />
            ))}
          </div>
        </div>

        {/* Icon picker */}
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-surface-700">Icon</label>
          <div className="flex flex-wrap gap-2">
            {PROJECT_ICONS.map((i) => {
              const IconComp = iconComponents[i] || FolderKanban;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIcon(i)}
                  className={cn(
                    'w-9 h-9 rounded-lg flex items-center justify-center transition-all',
                    icon === i
                      ? 'bg-brand-50 text-brand-600 ring-2 ring-brand-500/30'
                      : 'bg-surface-50 text-surface-500 hover:bg-surface-100'
                  )}
                >
                  <IconComp className="w-4 h-4" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Create project
          </Button>
        </div>
      </form>
    </Modal>
  );
}
