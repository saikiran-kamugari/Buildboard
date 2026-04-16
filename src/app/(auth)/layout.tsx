import { Kanban } from 'lucide-react';
import Link from 'next/link';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Left panel - branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-surface-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-dots opacity-40" />
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-brand-500/15 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-purple-500/10 rounded-full blur-[80px]" />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-brand-500 flex items-center justify-center">
              <Kanban className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-cabinet)' }}>
              TaskFlow
            </span>
          </Link>

          <div className="max-w-md">
            <h2
              className="text-4xl font-extrabold tracking-tight leading-tight mb-4"
              style={{ fontFamily: 'var(--font-cabinet)' }}
            >
              Organize your work,
              <br />
              <span className="text-gradient">amplify your impact.</span>
            </h2>
            <p className="text-surface-400 text-lg leading-relaxed">
              Join thousands of teams who manage projects with clarity and speed.
            </p>
          </div>

          <p className="text-surface-600 text-sm">&copy; 2024 TaskFlow. All rights reserved.</p>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-surface-50">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
