import React, { useState } from 'react'
import { SosRequest } from '../../data/rescue'

interface ReportIncidentModuleProps {
  onSubmitReport: (
    kind: 'UNVERIFIED' | 'VERIFIED',
    title: string,
    details: string,
  ) => void
  recentReports: SosRequest[]
  onFocusSos: (sos: SosRequest) => void
}

export const ReportIncidentModule: React.FC<ReportIncidentModuleProps> = ({
  onSubmitReport,
  recentReports,
  onFocusSos,
}) => {
  const [kind, setKind] = useState<'UNVERIFIED' | 'VERIFIED'>('UNVERIFIED')
  const [title, setTitle] = useState('')
  const [details, setDetails] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !details.trim()) return
    onSubmitReport(kind, title.trim(), details.trim())
    setTitle('')
    setDetails('')
    setSubmitted(true)
    window.setTimeout(() => setSubmitted(false), 2500)
  }

  return (
    <div className="space-y-3 leading-snug">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#17234a]">
        <div className="flex gap-3">
          {(['UNVERIFIED', 'VERIFIED'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`cursor-pointer ${
                kind === k ? 'text-[#ffe3b0] underline' : 'text-[#7fc4ee] hover:text-white'
              }`}
            >
              [{k}]
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2 pb-2 border-b border-[#3f8fc4]/35">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="LOCATION / LANDMARK"
          className="w-full bg-[#070c22] border border-[#3f8fc4] px-2 py-1 text-white"
        />
        <textarea
          rows={2}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="INCIDENT OR RESCUE DETAILS..."
          className="w-full bg-[#070c22] border border-[#3f8fc4] px-2 py-1 text-white resize-none"
        />
        <button type="submit" className="text-[#ffe3b0] hover:text-white underline cursor-pointer">
          [{submitted ? 'LOGGED_ON_MAP' : 'SUBMIT_REPORT'}]
        </button>
      </form>

      <p className="text-[#7fc4ee]">RECENT TRANSMISSIONS:</p>
      <div className="space-y-2">
        {recentReports.slice(0, 6).map((r, idx) => (
          <div key={r.id} className="border-b border-[#17234a] pb-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#ffe3b0]">
                0{idx + 1} &nbsp;{r.caller.toUpperCase()} ({new Date(r.createdAt).toLocaleTimeString()})
              </span>
              <button
                type="button"
                onClick={() => onFocusSos(r)}
                className="text-[#7fc4ee] hover:text-white underline cursor-pointer text-base"
              >
                [LOCATE]
              </button>
            </div>
            <p className="pl-6 text-slate-300">{r.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
