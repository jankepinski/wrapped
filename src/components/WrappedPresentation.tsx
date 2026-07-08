'use client'
import { useState, useCallback, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { WrappedData } from '@/lib/types'
import HeroSlide from './slides/HeroSlide'
import BigStatSlide from './slides/BigStatSlide'
import TopListSlide from './slides/TopListSlide'
import PersonalitySlide from './slides/PersonalitySlide'
import SummarySlide from './slides/SummarySlide'

type Props = {
  data: WrappedData
}

const slideVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? '100%' : '-100%',
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { type: 'spring' as const, stiffness: 300, damping: 30 },
  },
  exit: (dir: number) => ({
    x: dir > 0 ? '-100%' : '100%',
    opacity: 0,
    transition: { duration: 0.2 },
  }),
}

export default function WrappedPresentation({ data }: Props) {
  const [current, setCurrent] = useState(0)
  const [direction, setDirection] = useState(1)

  const goTo = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= data.slides.length) return
      setDirection(idx > current ? 1 : -1)
      setCurrent(idx)
    },
    [current, data.slides.length]
  )

  const next = useCallback(() => goTo(current + 1), [goTo, current])
  const prev = useCallback(() => goTo(current - 1), [goTo, current])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next()
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev])

  // Touch swipe
  useEffect(() => {
    let startX = 0
    const onTouchStart = (e: TouchEvent) => { startX = e.touches[0].clientX }
    const onTouchEnd = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - startX
      if (Math.abs(dx) > 50) dx < 0 ? next() : prev()
    }
    window.addEventListener('touchstart', onTouchStart)
    window.addEventListener('touchend', onTouchEnd)
    return () => {
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [next, prev])

  const slide = data.slides[current]
  const colors = data.colorPalette

  const renderSlide = () => {
    switch (slide.type) {
      case 'hero':
        return (
          <HeroSlide
            slide={slide}
            platform={data.platform}
            platformEmoji={data.platformEmoji}
            username={data.username}
            displayName={data.displayName}
            colors={colors}
          />
        )
      case 'big-stat':
        return <BigStatSlide slide={slide} colors={colors} />
      case 'top-list':
        return <TopListSlide slide={slide} colors={colors} />
      case 'personality':
        return <PersonalitySlide slide={slide} colors={colors} />
      case 'summary':
        return <SummarySlide slide={slide} wrapped={data} colors={colors} />
      default:
        return <BigStatSlide slide={slide} colors={colors} />
    }
  }

  return (
    <div
      className="relative w-full h-dvh overflow-hidden"
      style={{ background: '#0a0a0a' }}
      onClick={next}
    >
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={current}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          className="absolute inset-0"
          style={{ cursor: 'pointer' }}
        >
          {renderSlide()}
        </motion.div>
      </AnimatePresence>

      {/* Progress dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-50">
        {data.slides.map((_, i) => (
          <button
            key={i}
            onClick={e => { e.stopPropagation(); goTo(i) }}
            className="rounded-full transition-all duration-300"
            style={{
              width: i === current ? 24 : 8,
              height: 8,
              background: i === current ? colors.accent : 'rgba(255,255,255,0.3)',
            }}
          />
        ))}
      </div>

      {/* Slide counter */}
      <div className="absolute top-6 right-6 text-white/30 text-sm font-mono z-50 select-none">
        {current + 1} / {data.slides.length}
      </div>

      {/* Prev/Next buttons (desktop) */}
      {current > 0 && (
        <button
          onClick={e => { e.stopPropagation(); prev() }}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center text-white/40 hover:text-white/80 transition-colors z-50 text-xl hidden sm:flex"
          style={{ background: 'rgba(255,255,255,0.05)' }}
        >
          ‹
        </button>
      )}
      {current < data.slides.length - 1 && (
        <button
          onClick={e => { e.stopPropagation(); next() }}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center text-white/40 hover:text-white/80 transition-colors z-50 text-xl hidden sm:flex"
          style={{ background: 'rgba(255,255,255,0.05)' }}
        >
          ›
        </button>
      )}
    </div>
  )
}
