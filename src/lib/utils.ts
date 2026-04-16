import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Priority } from '@prisma/client';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function getPriorityConfig(priority: Priority) {
  const configs = {
    URGENT: { label: 'Urgent', color: '#fa5252', bg: 'bg-danger-500/10', text: 'text-danger-500', icon: '🔴' },
    HIGH:   { label: 'High', color: '#fd7e14', bg: 'bg-orange-500/10', text: 'text-orange-500', icon: '🟠' },
    MEDIUM: { label: 'Medium', color: '#fab005', bg: 'bg-warning-500/10', text: 'text-warning-600', icon: '🟡' },
    LOW:    { label: 'Low', color: '#868e96', bg: 'bg-surface-300/30', text: 'text-surface-500', icon: '⚪' },
  };
  return configs[priority];
}

export function formatDate(date: Date | string): string {
  const d = new Date(date);
  const now = new Date();
  const diff = d.getTime() - now.getTime();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  if (days > 0 && days <= 7) return `In ${days} days`;
  if (days < 0 && days >= -7) return `${Math.abs(days)} days ago`;

  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined });
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export const PROJECT_COLORS = [
  '#4c6ef5', '#7950f2', '#be4bdb', '#e64980',
  '#fa5252', '#fd7e14', '#fab005', '#40c057',
  '#12b886', '#15aabf', '#228be6', '#364fc7',
];

export const PROJECT_ICONS = [
  'folder', 'globe', 'zap', 'star', 'heart', 'briefcase',
  'code', 'smartphone', 'monitor', 'rocket', 'target', 'flag',
];
