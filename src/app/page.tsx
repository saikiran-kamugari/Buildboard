import Link from 'next/link';
import { ArrowRight, CheckCircle2, Kanban, Users, Zap } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-surface-950 text-white overflow-hidden">
      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
            <Kanban className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight" style={{ fontFamily: 'var(--font-cabinet)' }}>
            TaskFlow
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="px-4 py-2 text-sm text-surface-300 hover:text-white transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="px-5 py-2 text-sm font-medium bg-brand-500 hover:bg-brand-600 rounded-lg transition-all hover:shadow-lg hover:shadow-brand-500/25"
          >
            Get started free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="relative max-w-7xl mx-auto px-6 pt-20 pb-32">
        {/* Background effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-brand-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-40 left-20 w-[300px] h-[300px] bg-purple-500/8 rounded-full blur-[80px] pointer-events-none" />

        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 mb-8 rounded-full border border-surface-700 bg-surface-800/50 text-xs text-surface-300">
            <span className="w-1.5 h-1.5 rounded-full bg-success-400 animate-pulse" />
            Now in public beta
          </div>

          <h1
            className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6"
            style={{ fontFamily: 'var(--font-cabinet)' }}
          >
            Ship projects,
            <br />
            <span className="text-gradient">not spreadsheets.</span>
          </h1>

          <p className="text-lg sm:text-xl text-surface-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            TaskFlow is the project management tool your team actually wants to use.
            Kanban boards, real-time collaboration, and zero learning curve.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="group flex items-center gap-2 px-7 py-3.5 text-sm font-semibold bg-brand-500 hover:bg-brand-600 rounded-xl transition-all hover:shadow-xl hover:shadow-brand-500/25 hover:-translate-y-0.5"
            >
              Start for free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link
              href="/login"
              className="flex items-center gap-2 px-7 py-3.5 text-sm font-medium border border-surface-700 hover:border-surface-500 rounded-xl transition-all hover:bg-surface-800"
            >
              View demo
            </Link>
          </div>
        </div>

        {/* Feature cards */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-5 mt-28 max-w-4xl mx-auto">
          {[
            {
              icon: Kanban,
              title: 'Kanban Boards',
              desc: 'Drag-and-drop task management with customizable columns and priorities.',
            },
            {
              icon: Users,
              title: 'Team Collaboration',
              desc: 'Assign tasks, leave comments, and track progress together in real time.',
            },
            {
              icon: Zap,
              title: 'Blazing Fast',
              desc: 'Built on Next.js with optimistic updates. No loading spinners, ever.',
            },
          ].map((f) => (
            <div
              key={f.title}
              className="group p-6 rounded-2xl border border-surface-800 bg-surface-900/50 hover:border-surface-600 transition-all hover:-translate-y-1"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center mb-4 group-hover:bg-brand-500/20 transition-colors">
                <f.icon className="w-5 h-5 text-brand-400" />
              </div>
              <h3 className="font-bold mb-2" style={{ fontFamily: 'var(--font-cabinet)' }}>
                {f.title}
              </h3>
              <p className="text-sm text-surface-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Social proof */}
        <div className="relative z-10 flex flex-col items-center mt-20">
          <div className="flex -space-x-2 mb-3">
            {['#4c6ef5', '#be4bdb', '#fa5252', '#40c057', '#fab005'].map((c, i) => (
              <div
                key={i}
                className="w-8 h-8 rounded-full border-2 border-surface-950 flex items-center justify-center text-[10px] font-bold text-white"
                style={{ background: c }}
              >
                {String.fromCharCode(65 + i)}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1 mb-1">
            {[...Array(5)].map((_, i) => (
              <CheckCircle2 key={i} className="w-3.5 h-3.5 text-success-400" />
            ))}
          </div>
          <p className="text-sm text-surface-500">Trusted by 2,000+ teams worldwide</p>
        </div>
      </main>
    </div>
  );
}
