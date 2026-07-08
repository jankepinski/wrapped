'use client'
import { useState, FormEvent } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'

const EXAMPLES = [
  { label: 'GitHub', value: 'github.com/torvalds', emoji: '🐙' },
  { label: 'Chess.com', value: 'chess.com/member/magnuscarlsen', emoji: '♟️' },
  { label: 'Reddit', value: 'reddit.com/user/spez', emoji: '🤖' },
  { label: 'Last.fm', value: 'last.fm/user/RJ', emoji: '🎵' },
]

export default function ProfileInput() {
  const [value, setValue] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!value.trim() || loading) return
    setLoading(true)
    router.push(`/wrapped?input=${encodeURIComponent(value.trim())}`)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-xl mx-auto px-4"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div
          className="relative rounded-2xl p-[1px]"
          style={{ background: 'linear-gradient(135deg, #6366f1, #f43f5e, #f59e0b)' }}
        >
          <div className="relative rounded-2xl overflow-hidden" style={{ background: '#111' }}>
            <input
              type="text"
              value={value}
              onChange={e => setValue(e.target.value)}
              placeholder="Paste a profile URL or enter a username…"
              className="w-full bg-transparent text-white placeholder-white/30 px-5 py-5 pr-32 text-base outline-none"
              autoFocus
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="submit"
              disabled={!value.trim() || loading}
              className="absolute right-3 top-1/2 -translate-y-1/2 px-5 py-2.5 rounded-xl font-bold text-sm text-black disabled:opacity-40 transition-all hover:scale-105 active:scale-95 disabled:hover:scale-100"
              style={{ background: 'linear-gradient(135deg, #6366f1, #f43f5e)' }}
            >
              {loading ? '…' : 'Generate ✨'}
            </button>
          </div>
        </div>

        {/* Examples */}
        <div className="flex flex-wrap gap-2 justify-center">
          {EXAMPLES.map(ex => (
            <button
              key={ex.value}
              type="button"
              onClick={() => setValue(ex.value)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-white/60 hover:text-white/90 transition-colors"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <span>{ex.emoji}</span>
              <span>{ex.label}</span>
            </button>
          ))}
        </div>
      </form>
    </motion.div>
  )
}
