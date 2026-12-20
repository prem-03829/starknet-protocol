import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'

interface SoundToggleProps {
  onSoundChange: (enabled: boolean) => void
  onWarningPlayerReady: (play: (() => void) | null) => void
}

/**
 * Self-created original 8-bit pulse/triangle arpeggio using Web Audio API.
 * Never autoplays without explicit user interaction.
 */
export const SoundToggle: React.FC<SoundToggleProps> = ({
  onSoundChange,
  onWarningPlayerReady,
}) => {
  const [on, setOn] = useState(false)
  const ctxRef = useRef<AudioContext | null>(null)
  const timerRef = useRef<number | null>(null)

  const playEmergencyWarning = useCallback(() => {
    const ctx = ctxRef.current
    if (!ctx || ctx.state === 'closed') return

    const play = () => {
      const frequencies = [880, 660, 880, 660]
      const startAt = ctx.currentTime + 0.02

      frequencies.forEach((frequency, index) => {
        const start = startAt + index * 0.34
        const end = start + 0.3
        const oscillator = ctx.createOscillator()
        const gain = ctx.createGain()
        oscillator.type = 'square'
        oscillator.frequency.setValueAtTime(frequency, start)
        gain.gain.setValueAtTime(0.001, start)
        gain.gain.linearRampToValueAtTime(0.035, start + 0.025)
        gain.gain.setValueAtTime(0.035, end - 0.035)
        gain.gain.exponentialRampToValueAtTime(0.001, end)
        oscillator.connect(gain)
        gain.connect(ctx.destination)
        oscillator.start(start)
        oscillator.stop(end)
      })
    }

    if (ctx.state === 'suspended') {
      void ctx.resume().then(play).catch((error: unknown) => {
        console.warn('Emergency warning audio is unavailable.', error)
      })
      return
    }

    try {
      play()
    } catch (error) {
      console.warn('Emergency warning audio is unavailable.', error)
    }
  }, [])

  useEffect(() => {
    onWarningPlayerReady(playEmergencyWarning)
    return () => onWarningPlayerReady(null)
  }, [onWarningPlayerReady, playEmergencyWarning])

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
      ctxRef.current?.close().catch(() => {})
    }
  }, [])

  const toggle = () => {
    if (on) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current)
        timerRef.current = null
      }
      onSoundChange(false)
      setOn(false)
      return
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return

    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx()
    }
    const ctx = ctxRef.current
    if (ctx.state === 'suspended') {
      void ctx.resume().catch((error: unknown) => {
        console.warn('Console audio is unavailable.', error)
      })
    }

    // Original A-minor 8-bit tactical pulse sequence (royalty-free procedural notes)
    const notes = [220, 261.63, 329.63, 440, 329.63, 293.66, 261.63, 196]
    let step = 0

    const playNote = () => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'square'
      osc.frequency.setValueAtTime(notes[step % notes.length], ctx.currentTime)
      gain.gain.setValueAtTime(0.035, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.17)
      step += 1
    }

    playNote()
    timerRef.current = window.setInterval(playNote, 240)
    onSoundChange(true)
    setOn(true)
  }

  return (
    <button
      onClick={toggle}
      aria-pressed={on}
      title={on ? 'Mute 8-bit Audio' : 'Play 8-bit Audio'}
      className={`pixel-btn-green h-9 sm:h-10 px-2.5 sm:px-3 min-w-[42px] flex items-center justify-center gap-1.5 cursor-pointer shrink-0 touch-manipulation ${
        on ? 'brightness-110' : 'opacity-85'
      }`}
      style={{
        clipPath:
          'polygon(0 4px,4px 4px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 4px) calc(100% - 4px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 4px),0 calc(100% - 4px))',
      }}
    >
      {on ? <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
      <span className="hidden min-[380px]:inline font-pixel text-[7px] sm:text-[8px]">{on ? 'ON' : 'OFF'}</span>
    </button>
  )
}
