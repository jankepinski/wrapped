'use client'
import { motion, AnimatePresence } from 'framer-motion'
import { AgentEvent } from '@/lib/types'

type Props = {
  events: AgentEvent[]
  platform?: string
}

const icons: Record<string, string> = {
  thinking: '🧠',
  searching: '🔍',
  fetching: '📡',
  found: '✅',
  error: '❌',
}

function truncate(s: string, n = 60) {
  return s.length > n ? s.slice(0, n) + '…' : s
}

function getLabel(event: AgentEvent): string {
  switch (event.type) {
    case 'thinking':
      return event.message
    case 'searching':
      return `Searching: "${truncate(event.query, 50)}"`
    case 'fetching':
      return `Fetching: ${truncate(event.url, 50)}`
    case 'found':
      return event.summary
    case 'error':
      return `Error: ${event.message}`
    default:
      return ''
  }
}

export default function AgentProgress({ events }: Props) {
  const displayEvents = events.filter(e => e.type !== 'done').slice(-6)
  const lastEvent = displayEvents[displayEvents.length - 1]
  const isError = lastEvent?.type === 'error'

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-md mx-auto px-4">
      {/* Animated spinner */}
      <motion.div
        className="relative w-20 h-20"
        animate={isError ? {} : { rotate: 360 }}
        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
      >
        <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
          <circle cx="40" cy="40" r="35" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
          <motion.circle
            cx="40"
            cy="40"
            r="35"
            stroke={isError ? '#ef4444' : '#6366f1'}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="220"
            strokeDashoffset="150"
            style={{ transformOrigin: '50% 50%' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-2xl">
          {isError ? '❌' : '✨'}
        </div>
      </motion.div>

      {/* Status text */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-1">
          {isError ? 'Something went wrong' : 'Building your Wrapped…'}
        </h2>
        <p className="text-white/40 text-sm">This usually takes 30-90 seconds</p>
      </div>

      {/* Event log */}
      <div className="w-full rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <AnimatePresence initial={false}>
          {displayEvents.map((event, i) => {
            const isLast = i === displayEvents.length - 1
            return (
              <motion.div
                key={`${event.type}-${i}`}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: isLast ? 1 : 0.4, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="flex items-start gap-3 px-4 py-3 border-b border-white/5 last:border-0"
              >
                <span className="text-base mt-0.5 shrink-0">{icons[event.type] || '•'}</span>
                <span className="text-sm text-white/80 leading-relaxed font-mono">
                  {getLabel(event)}
                </span>
                {isLast && event.type !== 'error' && (
                  <motion.div
                    className="ml-auto shrink-0 w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5"
                    animate={{ opacity: [1, 0.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                )}
              </motion.div>
            )
          })}
        </AnimatePresence>

        {displayEvents.length === 0 && (
          <div className="px-4 py-6 text-center text-white/30 text-sm">
            Starting agent…
          </div>
        )}
      </div>
    </div>
  )
}
