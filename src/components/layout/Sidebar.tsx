'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import {
  Kanban, FolderKanban, Settings, LogOut, Plus, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { useAppStore } from '@/lib/store';

interface SidebarProps {
  user: { id: string; name: string; email: string; image?: string | null };
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const openCreateProject = useAppStore((s) => s.openCreateProject);

  const navItems = [
    { href: '/projects', icon: FolderKanban, label: 'Projects' },
    { href: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <aside
      className={cn(
        'relative flex flex-col bg-white border-r border-surface-200 transition-all duration-300',
        collapsed ? 'w-[68px]' : 'w-[260px]'
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 h-16 border-b border-surface-100">
        <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center flex-shrink-0">
          <Kanban className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <span className="text-lg font-bold tracking-tight" style={{ fontFamily: 'var(--font-cabinet)' }}>
            TaskFlow
          </span>
        )}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-white border border-surface-200 flex items-center justify-center text-surface-400 hover:text-surface-600 shadow-sm z-10"
      >
        {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </button>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-surface-600 hover:bg-surface-50 hover:text-surface-800'
              )}
            >
              <item.icon className={cn('w-[18px] h-[18px] flex-shrink-0', isActive && 'text-brand-600')} />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}

        {/* New project button */}
        <button
          onClick={openCreateProject}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-surface-500 hover:bg-surface-50 hover:text-surface-700 transition-all w-full"
        >
          <Plus className="w-[18px] h-[18px] flex-shrink-0" />
          {!collapsed && <span>New project</span>}
        </button>
      </nav>

      {/* User */}
      <div className="border-t border-surface-100 p-3">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar name={user.name} src={user.image} size="sm" />
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-surface-800 truncate">{user.name}</p>
              <p className="text-xs text-surface-400 truncate">{user.email}</p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="p-1.5 rounded-lg text-surface-400 hover:text-danger-500 hover:bg-danger-500/10 transition-colors"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
