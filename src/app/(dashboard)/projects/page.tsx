'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, FolderKanban, MoreHorizontal, Users, ListTodo } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { CreateProjectModal } from '@/components/projects/CreateProjectModal';
import { useAppStore } from '@/lib/store';
import apiClient from '@/lib/api-client';
import { cn } from '@/lib/utils';

interface ProjectSummary {
  id: string;
  name: string;
  description: string | null;
  color: string;
  icon: string;
  updatedAt: string;
  owner: { id: string; name: string; avatarUrl: string | null };
  members: { user: { id: string; name: string; avatarUrl: string | null } }[];
  _count: { tasks: number };
}

const iconMap: Record<string, typeof FolderKanban> = {
  folder: FolderKanban,
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const { isCreateProjectOpen, openCreateProject, closeCreateProject } = useAppStore();

  const fetchProjects = async () => {
    try {
      const data = await apiClient.get<ProjectSummary[]>('/api/projects');
      setProjects(data);
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleProjectCreated = () => {
    closeCreateProject();
    fetchProjects();
  };

  return (
    <div className="page-transition p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-surface-900" style={{ fontFamily: 'var(--font-cabinet)' }}>
            Projects
          </h1>
          <p className="text-surface-500 mt-1">
            {projects.length} project{projects.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button onClick={openCreateProject}>
          <Plus className="w-4 h-4" />
          New project
        </Button>
      </div>

      {/* Projects grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-48 rounded-2xl bg-surface-100 animate-pulse" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-surface-100 flex items-center justify-center mb-4">
            <FolderKanban className="w-8 h-8 text-surface-300" />
          </div>
          <h3 className="text-lg font-semibold text-surface-700 mb-1" style={{ fontFamily: 'var(--font-cabinet)' }}>
            No projects yet
          </h3>
          <p className="text-surface-400 mb-6">Create your first project to get started</p>
          <Button onClick={openCreateProject}>
            <Plus className="w-4 h-4" />
            Create project
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="group block p-6 rounded-2xl bg-white border border-surface-200 hover:border-surface-300 hover:shadow-glass transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: `${project.color}15` }}
                >
                  <FolderKanban className="w-5 h-5" style={{ color: project.color }} />
                </div>
                <button
                  className="p-1.5 rounded-lg text-surface-300 opacity-0 group-hover:opacity-100 hover:bg-surface-50 hover:text-surface-500 transition-all"
                  onClick={(e) => e.preventDefault()}
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>

              <h3 className="font-bold text-surface-900 mb-1 group-hover:text-brand-700 transition-colors" style={{ fontFamily: 'var(--font-cabinet)' }}>
                {project.name}
              </h3>
              {project.description && (
                <p className="text-sm text-surface-400 line-clamp-2 mb-4">{project.description}</p>
              )}

              <div className="flex items-center justify-between mt-auto pt-4 border-t border-surface-100">
                <div className="flex items-center gap-3 text-xs text-surface-400">
                  <span className="flex items-center gap-1">
                    <ListTodo className="w-3.5 h-3.5" />
                    {project._count.tasks}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {project.members.length}
                  </span>
                </div>
                <div className="flex -space-x-1.5">
                  {project.members.slice(0, 3).map((m) => (
                    <Avatar key={m.user.id} name={m.user.name} src={m.user.avatarUrl} size="xs" />
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <CreateProjectModal
        isOpen={isCreateProjectOpen}
        onClose={closeCreateProject}
        onCreated={handleProjectCreated}
      />
    </div>
  );
}
