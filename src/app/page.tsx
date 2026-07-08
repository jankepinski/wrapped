import ProfileInput from '@/components/ProfileInput'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Profile Wrapped — AI-powered stats for any platform',
  description:
    'Paste any profile URL and get a beautiful Spotify Wrapped-style summary — for GitHub, Chess.com, Reddit, Last.fm, and more.',
}

export default function HomePage() {
  return (
    <main
      className="min-h-dvh flex flex-col items-center justify-center text-white relative overflow-hidden"
      style={{ background: '#0a0a0a' }}
    >
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div
          className="absolute w-[600px] h-[600px] rounded-full blur-3xl opacity-15"
          style={{ background: '#6366f1', top: '-10%', left: '-10%' }}
        />
        <div
          className="absolute w-[400px] h-[400px] rounded-full blur-3xl opacity-10"
          style={{ background: '#f43f5e', bottom: '0', right: '0' }}
        />
        <div
          className="absolute w-[300px] h-[300px] rounded-full blur-3xl opacity-10"
          style={{
            background: '#f59e0b',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%,-50%)',
          }}
        />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-12 w-full py-16 px-4">
        {/* Header */}
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="text-5xl">🎁</div>
          <h1 className="text-5xl sm:text-7xl font-black tracking-tight leading-none">
            Profile{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #6366f1 0%, #f43f5e 50%, #f59e0b 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Wrapped
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-white/50 max-w-md leading-relaxed">
            Paste any profile link. Get a beautiful, AI-generated{' '}
            <span className="text-white/80">year in review</span> — for any platform.
          </p>
        </div>

        <ProfileInput />

        {/* Feature tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl w-full mt-4">
          {[
            {
              emoji: '🤖',
              title: 'Any platform',
              desc: 'GitHub, Chess.com, Reddit, Last.fm, and more',
            },
            {
              emoji: '🔍',
              title: 'Finds the API',
              desc: 'AI agent discovers the right data automatically',
            },
            {
              emoji: '✨',
              title: 'Personalized',
              desc: 'Your unique stats, story, and personality type',
            },
          ].map(f => (
            <div
              key={f.title}
              className="flex flex-col gap-2 p-4 rounded-2xl text-center"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
              }}
            >
              <div className="text-2xl">{f.emoji}</div>
              <div className="font-bold text-sm">{f.title}</div>
              <div className="text-xs text-white/40">{f.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
