import React, { useEffect, useRef, useState } from 'react'

interface CommsLine {
  id: number
  sender: 'FRIDAY' | 'USER' | 'DOOM' | 'SYS'
  text: string
  time: string
}

interface CommsModuleProps {
  onCommand: (cmd: string) => string | void
  doomIntensity: number
}

const getNowTime = () =>
  new Date().toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })

export const CommsModule: React.FC<CommsModuleProps> = ({ onCommand, doomIntensity }) => {
  const [input, setInput] = useState('')
  const [lines, setLines] = useState<CommsLine[]>([
    {
      id: 1,
      sender: 'SYS',
      text: 'STARK UPLINK READY. F.R.I.D.A.Y. TERMINAL ONLINE.',
      time: getNowTime(),
    },
    {
      id: 2,
      sender: 'FRIDAY',
      text: 'TYPE "help" FOR COMMANDS: scan latveria, london, nyc, status, doom, reset.',
      time: getNowTime(),
    },
  ])
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [lines])

  useEffect(() => {
    if (doomIntensity >= 0.9) {
      setLines((prev) => {
        if (prev.some((l) => l.sender === 'DOOM')) return prev
        return [
          ...prev,
          {
            id: Date.now(),
            sender: 'DOOM',
            text: 'LATVERIA OVERRIDE ACTIVE. RESISTANCE IS FUTILE, STARK.',
            time: getNowTime(),
          },
        ]
      })
    }
  }, [doomIntensity])

  const submitCommand = (raw: string) => {
    const cmd = raw.trim()
    if (!cmd) return
    const now = getNowTime()
    const reply = onCommand(cmd.toLowerCase())
    setLines((prev) => [
      ...prev,
      { id: Date.now(), sender: 'USER', text: cmd, time: now },
      ...(reply
        ? [
            {
              id: Date.now() + 1,
              sender: doomIntensity > 0.7 ? ('DOOM' as const) : ('FRIDAY' as const),
              text: reply,
              time: now,
            },
          ]
        : []),
    ])
    setInput('')
  }

  return (
    <div className="flex flex-col h-full gap-2.5 leading-snug">
      <div className="flex-1 min-h-[180px] overflow-y-auto hud-scroll border-b border-[#3f8fc4]/35 pb-2 space-y-1">
        {lines.map((line) => (
          <div key={line.id}>
            <span className="text-[#7fc4ee] mr-1.5">[{line.time}]</span>
            <span
              className={`mr-1.5 ${
                line.sender === 'DOOM'
                  ? 'text-[#d33a3a]'
                  : line.sender === 'USER'
                    ? 'text-[#f08a1c]'
                    : line.sender === 'SYS'
                      ? 'text-[#7fc4ee]'
                      : 'text-[#ffe3b0]'
              }`}
            >
              {line.sender}&gt;
            </span>
            <span className="text-white">{line.text}</span>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div className="flex flex-wrap gap-3">
        {['scan latveria', 'status', 'doom', 'reset'].map((qc) => (
          <button
            key={qc}
            type="button"
            onClick={() => submitCommand(qc)}
            className="text-[#7fc4ee] hover:text-white underline cursor-pointer"
          >
            [/{qc}]
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          submitCommand(input)
        }}
        className="flex items-center gap-2 border-t border-[#17234a] pt-2"
      >
        <span className="text-[#ffe3b0]">&gt;</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="ENTER COMMAND..."
          className="flex-1 bg-transparent outline-none text-white placeholder:text-slate-500"
        />
        <button type="submit" className="text-[#ffe3b0] hover:text-white underline cursor-pointer">
          [EXEC]
        </button>
      </form>
    </div>
  )
}
