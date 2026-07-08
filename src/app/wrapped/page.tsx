'use client'
import { useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { useAgent } from '@/lib/agent/useAgent'
import AgentProgress from '@/components/AgentProgress'
import WrappedPresentation from '@/components/WrappedPresentation'

function WrappedContent() {
  const searchParams = useSearchParams()
  const input = searchParams.get('input') || ''
  const { state, run } = useAgent()

  useEffect(() => {
    if (input && state.status === 'idle') {
      run(input)
    }
  }, [input, run, state.status])

  if (!input) {
    return (
      <div
        className="min-h-dvh flex items-center justify-center text-white"
        style={{ background: '#0a0a0a' }}
      >
        <div className="text-center">
          <p className="text-white/50 mb-4">No profile provided.</p>
          <a
            href="/"
            className="text-indigo-400 hover:text-indigo-300 transition-colors font-medium"
          >
            ← Go back
          </a>
        </div>
      </div>
    )
  }

  if (state.status === 'done' && state.result) {
    return <WrappedPresentation data={state.result} />
  }

  return (
    <div
      className="min-h-dvh flex flex-col items-center justify-center text-white relative overflow-hidden"
      style={{ background: '#0a0a0a' }}
    >
      {/* Subtle animated background */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-10 animate-pulse"
          style={{ background: '#6366f1', top: '20%', left: '30%', transform: 'translate(-50%,-50%)' }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md mx-auto py-16">
        <AgentProgress events={state.events} />

        {state.status === 'error' && (
          <div className="mt-8 text-center">
            <p className="text-red-400 text-sm mb-4">{state.error}</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => run(input)}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
              >
                Try again
              </button>
              <a
                href="/"
                className="px-5 py-2.5 rounded-xl text-white/60 hover:text-white/90 text-sm font-semibold transition-colors"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                ← Back
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function WrappedPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-dvh flex items-center justify-center text-white"
          style={{ background: '#0a0a0a' }}
        >
          <div className="text-white/40">Loading…</div>
        </div>
      }
    >
      <WrappedContent />
    </Suspense>
  )
}
