'use client';

import { useSession, signOut } from 'next-auth/react';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { LogOut, User, Shield, Bell } from 'lucide-react';

export default function SettingsPage() {
  const { data: session } = useSession();
  const user = session?.user;

  if (!user) return null;

  return (
    <div className="page-transition p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-surface-900 mb-1" style={{ fontFamily: 'var(--font-cabinet)' }}>
        Settings
      </h1>
      <p className="text-surface-500 mb-8">Manage your account and preferences</p>

      {/* Profile section */}
      <div className="bg-white rounded-2xl border border-surface-200 p-6 mb-6">
        <div className="flex items-center gap-2 mb-5">
          <User className="w-4 h-4 text-surface-400" />
          <h2 className="text-sm font-semibold text-surface-700 uppercase tracking-wider">Profile</h2>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <Avatar name={user.name || ''} src={user.image} size="lg" />
          <div>
            <p className="font-semibold text-surface-900">{user.name}</p>
            <p className="text-sm text-surface-500">{user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-surface-500 mb-1">Full name</label>
            <input
              className="w-full h-10 px-3 rounded-lg border border-surface-200 bg-surface-50 text-sm text-surface-700"
              value={user.name || ''}
              readOnly
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-surface-500 mb-1">Email</label>
            <input
              className="w-full h-10 px-3 rounded-lg border border-surface-200 bg-surface-50 text-sm text-surface-700"
              value={user.email || ''}
              readOnly
            />
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-2xl border border-surface-200 p-6 mb-6">
        <div className="flex items-center gap-2 mb-5">
          <Bell className="w-4 h-4 text-surface-400" />
          <h2 className="text-sm font-semibold text-surface-700 uppercase tracking-wider">Notifications</h2>
        </div>
        <div className="space-y-3">
          {['Email notifications for task assignments', 'Email notifications for comments', 'Weekly project digest'].map((label) => (
            <label key={label} className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-50 cursor-pointer transition-colors">
              <span className="text-sm text-surface-700">{label}</span>
              <div className="relative">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-9 h-5 bg-surface-200 peer-checked:bg-brand-500 rounded-full transition-colors" />
                <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm peer-checked:translate-x-4 transition-transform" />
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Danger zone */}
      <div className="bg-white rounded-2xl border border-danger-200 p-6">
        <div className="flex items-center gap-2 mb-5">
          <Shield className="w-4 h-4 text-danger-400" />
          <h2 className="text-sm font-semibold text-danger-600 uppercase tracking-wider">Danger zone</h2>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-surface-700">Sign out of your account</p>
            <p className="text-xs text-surface-400 mt-0.5">You can sign back in anytime</p>
          </div>
          <Button variant="danger" size="sm" onClick={() => signOut({ callbackUrl: '/login' })}>
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </Button>
        </div>
      </div>
    </div>
  );
}
