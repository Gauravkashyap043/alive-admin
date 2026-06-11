import { useMemo, useState, type ReactNode } from 'react'
import clsx from 'clsx'
import {
  FiActivity,
  FiBarChart2,
  FiCalendar,
  FiCheckCircle,
  FiChevronRight,
  FiClock,
  FiDownload,
  FiFileText,
  FiFilter,
  FiMessageSquare,
  FiMoreHorizontal,
  FiPaperclip,
  FiSearch,
  FiSettings,
  FiShield,
  FiUser,
  FiVideo,
  FiX,
} from 'react-icons/fi'

const appointments = [
  { id: 'APT-1048', patient: 'Maya Patel', doctor: 'Dr. Rohan Mehta', type: 'Video', time: '09:30 AM', date: 'Today', status: 'confirmed' },
  { id: 'APT-1049', patient: 'Ethan Walker', doctor: 'Dr. Anika Shah', type: 'In person', time: '11:00 AM', date: 'Today', status: 'pending' },
  { id: 'APT-1050', patient: 'Noah Williams', doctor: 'Dr. Rohan Mehta', type: 'Video', time: '02:15 PM', date: 'Today', status: 'in progress' },
  { id: 'APT-1051', patient: 'Sophia Martin', doctor: 'Dr. Leena Rao', type: 'Call', time: '04:45 PM', date: 'Tomorrow', status: 'rescheduled' },
  { id: 'APT-1052', patient: 'Oliver Brown', doctor: 'Dr. Anika Shah', type: 'Video', time: '10:15 AM', date: 'Tomorrow', status: 'cancelled' },
]

const records = [
  { id: 'DOC-2081', title: 'Complete blood count', owner: 'Maya Patel', kind: 'Lab report', date: 'Jun 10, 2026', status: 'Analyzed', starred: true },
  { id: 'DOC-2082', title: 'Cardiology consultation', owner: 'Ethan Walker', kind: 'Clinical note', date: 'Jun 10, 2026', status: 'Ready', starred: false },
  { id: 'RX-1194', title: 'Hypertension follow-up', owner: 'Sophia Martin', kind: 'Prescription', date: 'Jun 9, 2026', status: 'Active', starred: false },
  { id: 'DOC-2083', title: 'Chest X-ray', owner: 'Noah Williams', kind: 'Imaging report', date: 'Jun 9, 2026', status: 'Processing', starred: true },
  { id: 'RX-1195', title: 'Post-operative care', owner: 'Oliver Brown', kind: 'Prescription', date: 'Jun 8, 2026', status: 'Completed', starred: false },
]

const conversations = [
  { id: 'CONV-4021', patient: 'Maya Patel', topic: 'Persistent headache', model: 'Clinical assistant', messages: 14, updated: '8 min ago', risk: 'Routine' },
  { id: 'CONV-4020', patient: 'Ethan Walker', topic: 'Chest discomfort', model: 'Triage assistant', messages: 9, updated: '24 min ago', risk: 'Review' },
  { id: 'CONV-4019', patient: 'Sophia Martin', topic: 'Medication side effects', model: 'Clinical assistant', messages: 18, updated: '1 hr ago', risk: 'Routine' },
  { id: 'CONV-4018', patient: 'Noah Williams', topic: 'Post-surgery fever', model: 'Triage assistant', messages: 11, updated: '2 hrs ago', risk: 'Escalated' },
]

function PreviewHeader({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold text-slate-950">{title}</h2>
          <span className="rounded bg-violet-50 px-2 py-1 text-[10px] font-extrabold uppercase tracking-[.08em] text-violet-700">
            UI preview
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      {children}
    </div>
  )
}

function PreviewNotice() {
  return (
    <div className="mb-5 flex items-start gap-3 rounded-lg border border-violet-200 bg-violet-50 px-4 py-3 text-sm text-violet-900">
      <FiShield className="mt-0.5 shrink-0" />
      <p>
        This screen represents documented API functionality. Its data and actions are interface-only and do not call additional APIs.
      </p>
    </div>
  )
}

function Metric({ label, value, detail, icon: Icon }: { label: string; value: string; detail: string; icon: typeof FiActivity }) {
  return (
    <div className="panel p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.06em] text-slate-400">{label}</p>
          <p className="mt-3 text-3xl font-bold text-slate-950">{value}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-violet-50 text-violet-700">
          <Icon />
        </div>
      </div>
      <p className="mt-3 text-xs font-semibold text-slate-500">{detail}</p>
    </div>
  )
}

function PreviewBadge({ value }: { value: string }) {
  const colors: Record<string, string> = {
    confirmed: 'bg-emerald-50 text-emerald-700',
    active: 'bg-emerald-50 text-emerald-700',
    analyzed: 'bg-emerald-50 text-emerald-700',
    ready: 'bg-blue-50 text-blue-700',
    routine: 'bg-blue-50 text-blue-700',
    pending: 'bg-amber-50 text-amber-700',
    processing: 'bg-amber-50 text-amber-700',
    review: 'bg-amber-50 text-amber-700',
    'in progress': 'bg-violet-50 text-violet-700',
    rescheduled: 'bg-cyan-50 text-cyan-700',
    cancelled: 'bg-slate-100 text-slate-600',
    completed: 'bg-slate-100 text-slate-600',
    escalated: 'bg-red-50 text-red-700',
  }
  return (
    <span className={clsx('inline-flex rounded-full px-2.5 py-1 text-xs font-bold capitalize', colors[value.toLowerCase()] || 'bg-slate-100 text-slate-600')}>
      {value}
    </span>
  )
}

function SearchBar({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <div className="relative min-w-0 flex-1">
      <FiSearch className="absolute left-3 top-3.5 text-slate-400" />
      <input className="field pl-10" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </div>
  )
}

export function AppointmentsPreviewPage() {
  const [tab, setTab] = useState('All')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<(typeof appointments)[number] | null>(null)
  const tabs = ['All', 'Confirmed', 'Pending', 'In progress', 'Cancelled']
  const filtered = useMemo(
    () => appointments.filter((item) => {
      const matchesTab = tab === 'All' || item.status.toLowerCase() === tab.toLowerCase()
      const term = search.trim().toLowerCase()
      return matchesTab && (!term || `${item.patient} ${item.doctor} ${item.id}`.toLowerCase().includes(term))
    }),
    [search, tab],
  )

  return (
    <>
      <PreviewHeader title="Appointment operations" description="Monitor booking flow, consultation readiness, and schedule exceptions.">
        <button className="btn-secondary" disabled><FiCalendar /> Calendar view</button>
      </PreviewHeader>
      <PreviewNotice />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Today" value="18" detail="12 video · 6 in person" icon={FiCalendar} />
        <Metric label="Awaiting approval" value="4" detail="Doctor response required" icon={FiClock} />
        <Metric label="In progress" value="3" detail="Live consultations" icon={FiVideo} />
        <Metric label="Exceptions" value="2" detail="Cancelled or rescheduled" icon={FiActivity} />
      </div>
      <section className="panel mt-5 overflow-hidden">
        <div className="border-b border-slate-100 p-4">
          <div className="flex flex-col gap-3 xl:flex-row">
            <SearchBar value={search} onChange={setSearch} placeholder="Search patient, doctor, or appointment ID" />
            <button className="btn-secondary"><FiFilter /> More filters</button>
          </div>
          <div className="mt-4 flex gap-1 overflow-x-auto border-b border-slate-200">
            {tabs.map((item) => (
              <button key={item} className={clsx('min-h-10 shrink-0 border-b-2 px-4 text-sm font-bold', tab === item ? 'border-[#8a37ff] text-[#7229dc]' : 'border-transparent text-slate-500')} onClick={() => setTab(item)}>
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Appointment</th><th>Patient</th><th>Doctor</th><th>Mode</th><th>Schedule</th><th>Status</th><th /></tr></thead>
            <tbody>{filtered.map((item) => (
              <tr key={item.id}>
                <td className="font-bold text-slate-800">{item.id}</td>
                <td>{item.patient}</td><td>{item.doctor}</td>
                <td><span className="inline-flex items-center gap-2">{item.type === 'Video' ? <FiVideo /> : <FiUser />}{item.type}</span></td>
                <td><p className="font-semibold text-slate-700">{item.time}</p><p className="mt-1 text-xs text-slate-500">{item.date}</p></td>
                <td><PreviewBadge value={item.status} /></td>
                <td><button className="btn-secondary min-h-9 px-3" onClick={() => setSelected(item)}>View <FiChevronRight /></button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>
      <PreviewDrawer title="Appointment details" open={Boolean(selected)} onClose={() => setSelected(null)}>
        {selected ? (
          <div className="space-y-6">
            <div className="flex items-start justify-between"><div><p className="text-xs font-bold text-slate-400">{selected.id}</p><h3 className="mt-1 text-xl font-bold text-slate-950">{selected.patient}</h3></div><PreviewBadge value={selected.status} /></div>
            <div className="grid grid-cols-2 gap-3">
              <PreviewDetail label="Assigned doctor" value={selected.doctor} />
              <PreviewDetail label="Consultation mode" value={selected.type} />
              <PreviewDetail label="Date" value={selected.date} />
              <PreviewDetail label="Time" value={selected.time} />
            </div>
            <Timeline items={['Appointment requested', 'Payment confirmed', 'Doctor notified', selected.status === 'confirmed' ? 'Ready to join' : 'Awaiting next action']} />
            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">
              <button className="btn-primary" disabled><FiVideo /> Join session</button>
              <button className="btn-secondary" disabled>Reschedule</button>
            </div>
          </div>
        ) : null}
      </PreviewDrawer>
    </>
  )
}

export function ClinicalRecordsPreviewPage() {
  const [kind, setKind] = useState('All records')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<(typeof records)[number] | null>(null)
  const filtered = records.filter((record) => {
    const typeMatches = kind === 'All records' || (kind === 'Prescriptions' ? record.kind === 'Prescription' : record.kind !== 'Prescription')
    const term = search.toLowerCase()
    return typeMatches && (!term || `${record.title} ${record.owner} ${record.id}`.toLowerCase().includes(term))
  })

  return (
    <>
      <PreviewHeader title="Clinical records" description="A unified operational view of documents, analysis, and prescriptions.">
        <button className="btn-secondary" disabled><DownloadIcon /> Export register</button>
      </PreviewHeader>
      <PreviewNotice />
      <div className="grid gap-4 sm:grid-cols-3">
        <Metric label="Documents" value="1,284" detail="46 uploaded this week" icon={FiFileText} />
        <Metric label="Prescriptions" value="386" detail="74 currently active" icon={FiPaperclip} />
        <Metric label="AI analysis queue" value="12" detail="3 require review" icon={FiActivity} />
      </div>
      <section className="panel mt-5 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row">
          <SearchBar value={search} onChange={setSearch} placeholder="Search title, patient, or record ID" />
          <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-1">
            {['All records', 'Documents', 'Prescriptions'].map((item) => (
              <button key={item} className={clsx('min-h-9 rounded px-3 text-sm font-bold', kind === item ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-500')} onClick={() => setKind(item)}>{item}</button>
            ))}
          </div>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Record</th><th>Patient</th><th>Type</th><th>Created</th><th>Processing</th><th /></tr></thead>
            <tbody>{filtered.map((record) => (
              <tr key={record.id}>
                <td><p className="font-bold text-slate-800">{record.title}</p><p className="mt-1 text-xs text-slate-500">{record.id}</p></td>
                <td>{record.owner}</td><td>{record.kind}</td><td>{record.date}</td><td><PreviewBadge value={record.status} /></td>
                <td><button className="btn-secondary min-h-9 px-3" onClick={() => setSelected(record)}>Inspect <FiChevronRight /></button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>
      <PreviewDrawer title="Record inspection" open={Boolean(selected)} onClose={() => setSelected(null)}>
        {selected ? (
          <div className="space-y-6">
            <div><p className="text-xs font-bold text-slate-400">{selected.id}</p><h3 className="mt-1 text-xl font-bold text-slate-950">{selected.title}</h3><p className="mt-1 text-sm text-slate-500">{selected.owner}</p></div>
            <div className="grid grid-cols-2 gap-3"><PreviewDetail label="Record type" value={selected.kind} /><PreviewDetail label="Created" value={selected.date} /><PreviewDetail label="Analysis status" value={selected.status} /><PreviewDetail label="Starred" value={selected.starred ? 'Yes' : 'No'} /></div>
            <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-bold text-slate-800">Document preview area</p>
              <div className="mt-4 flex aspect-[4/3] items-center justify-center rounded border border-dashed border-slate-300 bg-white text-center text-sm text-slate-400">
                File preview and AI analysis results
              </div>
            </div>
            <div className="flex gap-3 border-t border-slate-100 pt-5"><button className="btn-primary" disabled><FiDownload /> Download</button><button className="btn-secondary" disabled>Edit metadata</button></div>
          </div>
        ) : null}
      </PreviewDrawer>
    </>
  )
}

export function ConversationsPreviewPage() {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<(typeof conversations)[number] | null>(conversations[0])
  const filtered = conversations.filter((item) => `${item.patient} ${item.topic} ${item.id}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <>
      <PreviewHeader title="AI conversations" description="Review assisted-care sessions, predictions, and audit readiness.">
        <button className="btn-secondary" disabled><FiBarChart2 /> Model analytics</button>
      </PreviewHeader>
      <PreviewNotice />
      <div className="grid min-h-[620px] gap-5 xl:grid-cols-[380px_minmax(0,1fr)]">
        <section className="panel overflow-hidden">
          <div className="border-b border-slate-100 p-4"><SearchBar value={search} onChange={setSearch} placeholder="Search conversations" /></div>
          <div className="divide-y divide-slate-100">
            {filtered.map((item) => (
              <button key={item.id} className={clsx('w-full p-4 text-left hover:bg-violet-50/40', selected?.id === item.id && 'bg-violet-50')} onClick={() => setSelected(item)}>
                <div className="flex items-start justify-between gap-3"><p className="font-bold text-slate-800">{item.patient}</p><span className="text-xs text-slate-400">{item.updated}</span></div>
                <p className="mt-1 truncate text-sm text-slate-600">{item.topic}</p>
                <div className="mt-3 flex items-center justify-between"><span className="text-xs font-semibold text-slate-400">{item.messages} messages</span><PreviewBadge value={item.risk} /></div>
              </button>
            ))}
          </div>
        </section>
        <section className="panel flex min-h-0 flex-col overflow-hidden">
          {selected ? (
            <>
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div><h3 className="font-bold text-slate-900">{selected.topic}</h3><p className="mt-1 text-xs text-slate-500">{selected.id} · {selected.model}</p></div>
                <button className="btn-secondary h-9 min-h-0 w-9 p-0" aria-label="Conversation actions"><FiMoreHorizontal /></button>
              </div>
              <div className="flex-1 space-y-5 overflow-y-auto bg-slate-50/60 p-5">
                <ChatBubble side="patient" text="I have had this symptom for the past few days and would like to understand whether I should see a doctor." />
                <ChatBubble side="assistant" text="I can help organize the symptoms and identify appropriate next steps. I will ask a few focused questions before suggesting the right level of care." />
                <ChatBubble side="patient" text="It is more noticeable in the evening, but I do not have any breathing difficulty." />
                <div className="rounded-md border border-amber-200 bg-amber-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-amber-800"><FiActivity /> Prediction review</div>
                  <p className="mt-2 text-sm leading-6 text-amber-800/80">Suggested disposition and confidence details would appear here for authorized review.</p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 p-4"><p className="text-xs font-semibold text-slate-500">Audit trail available for this session</p><button className="btn-secondary" disabled>Open audit</button></div>
            </>
          ) : null}
        </section>
      </div>
    </>
  )
}

export function PlatformPreviewPage() {
  const [section, setSection] = useState('System')
  return (
    <>
      <PreviewHeader title="Platform configuration" description="Interface concepts for health, preferences, usage, billing, and model availability." />
      <PreviewNotice />
      <div className="grid gap-5 xl:grid-cols-[230px_minmax(0,1fr)]">
        <nav className="panel h-fit p-2">
          {['System', 'Models', 'Specializations', 'Usage', 'Billing'].map((item) => (
            <button key={item} className={clsx('flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-bold', section === item ? 'bg-violet-50 text-violet-700' : 'text-slate-600 hover:bg-slate-50')} onClick={() => setSection(item)}>
              {item === 'System' ? <FiActivity /> : item === 'Models' ? <FiMessageSquare /> : item === 'Specializations' ? <FiUser /> : item === 'Usage' ? <FiBarChart2 /> : <FiFileText />}
              {item}
            </button>
          ))}
        </nav>
        <section className="panel min-h-[560px] p-6">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5"><div><h3 className="text-lg font-bold text-slate-900">{section}</h3><p className="mt-1 text-sm text-slate-500">Configuration and monitoring UI for {section.toLowerCase()} capabilities.</p></div><FiSettings className="text-slate-400" /></div>
          {section === 'System' ? <SystemPanel /> : section === 'Models' ? <ModelsPanel /> : section === 'Specializations' ? <SpecializationsPanel /> : section === 'Usage' ? <UsagePanel /> : <BillingPanel />}
        </section>
      </div>
    </>
  )
}

function SystemPanel() {
  return <div className="mt-6 grid gap-4 sm:grid-cols-2"><Service name="Core API" state="Operational" latency="124 ms" /><Service name="Document processing" state="Operational" latency="418 ms" /><Service name="Conversation service" state="Operational" latency="206 ms" /><Service name="Video consultations" state="Monitoring" latency="—" /></div>
}

function Service({ name, state, latency }: { name: string; state: string; latency: string }) {
  return <div className="rounded-md border border-slate-200 p-4"><div className="flex items-center justify-between"><p className="font-bold text-slate-800">{name}</p><span className={clsx('h-2.5 w-2.5 rounded-full', state === 'Operational' ? 'bg-emerald-500' : 'bg-amber-500')} /></div><div className="mt-5 flex justify-between text-xs font-semibold text-slate-500"><span>{state}</span><span>{latency}</span></div></div>
}

function ModelsPanel() {
  return <div className="mt-6 space-y-3">{['Clinical assistant', 'Triage assistant', 'Document analyzer'].map((name, index) => <div key={name} className="flex items-center justify-between rounded-md border border-slate-200 p-4"><div><p className="font-bold text-slate-800">{name}</p><p className="mt-1 text-xs text-slate-500">{index === 2 ? 'Document extraction and summarization' : 'Conversation and prediction workflow'}</p></div><div className="flex items-center gap-3"><PreviewBadge value="Active" /><button className="btn-secondary h-9 min-h-0 w-9 p-0" disabled aria-label="Model settings"><FiSettings /></button></div></div>)}</div>
}

function SpecializationsPanel() {
  return <div className="mt-6"><div className="flex gap-3"><SearchBar value="" onChange={() => undefined} placeholder="Search specializations" /><button className="btn-primary" disabled>Add specialization</button></div><div className="mt-5 grid gap-3 sm:grid-cols-2">{['Cardiology', 'Dermatology', 'General medicine', 'Neurology', 'Pediatrics', 'Psychiatry'].map((name, index) => <div key={name} className="flex items-center justify-between rounded-md border border-slate-200 p-4"><div><p className="font-bold text-slate-800">{name}</p><p className="mt-1 text-xs text-slate-500">{8 + index * 3} listed doctors</p></div><FiChevronRight className="text-slate-400" /></div>)}</div></div>
}

function UsagePanel() {
  return <div className="mt-6"><div className="grid gap-4 sm:grid-cols-3"><Metric label="API requests" value="84.2k" detail="This billing period" icon={FiActivity} /><Metric label="AI responses" value="12.8k" detail="Conversation turns" icon={FiMessageSquare} /><Metric label="Storage" value="38 GB" detail="Documents and reports" icon={FiFileText} /></div><div className="mt-5 rounded-md border border-slate-200 p-5"><p className="font-bold text-slate-800">Usage trend</p><div className="mt-5 flex h-48 items-end gap-3">{[42, 58, 48, 70, 64, 82, 74, 91, 78, 88, 96, 84].map((height, index) => <div key={index} className="flex-1 rounded-t bg-violet-200" style={{ height: `${height}%` }} />)}</div></div></div>
}

function BillingPanel() {
  return <div className="mt-6 space-y-4"><div className="rounded-md border border-slate-200 p-5"><p className="text-xs font-bold uppercase tracking-[.06em] text-slate-400">Current plan</p><div className="mt-3 flex items-end justify-between"><div><p className="text-2xl font-bold text-slate-950">AliveAI Clinical</p><p className="mt-1 text-sm text-slate-500">Monthly platform subscription</p></div><PreviewBadge value="Active" /></div></div><div className="rounded-md border border-slate-200 p-5"><div className="flex items-center justify-between"><div><p className="font-bold text-slate-800">Latest invoice</p><p className="mt-1 text-sm text-slate-500">June 2026 · Invoice #INV-0626</p></div><button className="btn-secondary" disabled><FiDownload /> Download</button></div></div></div>
}

function PreviewDrawer({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  if (!open) return null
  return <div className="fixed inset-0 z-50"><button className="absolute inset-0 bg-black/35" aria-label="Close preview panel" onClick={onClose} /><aside className="absolute right-0 top-0 h-full w-full max-w-[560px] overflow-y-auto bg-white shadow-2xl"><div className="sticky top-0 z-10 flex h-[70px] items-center justify-between border-b border-slate-200 bg-white px-6"><h2 className="text-lg font-bold text-slate-900">{title}</h2><button className="btn-secondary h-9 min-h-0 w-9 p-0" onClick={onClose} aria-label="Close"><FiX /></button></div><div className="p-6">{children}</div></aside></div>
}

function PreviewDetail({ label, value }: { label: string; value: string }) {
  return <div className="rounded-md bg-slate-50 p-3"><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-1 text-sm font-bold text-slate-800">{value}</p></div>
}

function Timeline({ items }: { items: string[] }) {
  return <div><p className="mb-4 text-sm font-bold text-slate-900">Appointment timeline</p><div className="space-y-0">{items.map((item, index) => <div key={item} className="flex gap-3"><div className="flex flex-col items-center"><span className={clsx('flex h-6 w-6 items-center justify-center rounded-full', index < items.length - 1 ? 'bg-emerald-100 text-emerald-700' : 'bg-violet-100 text-violet-700')}>{index < items.length - 1 ? <FiCheckCircle /> : <FiClock />}</span>{index < items.length - 1 ? <span className="h-8 w-px bg-slate-200" /> : null}</div><p className="pt-0.5 text-sm font-semibold text-slate-700">{item}</p></div>)}</div></div>
}

function ChatBubble({ side, text }: { side: 'patient' | 'assistant'; text: string }) {
  return <div className={clsx('flex', side === 'patient' ? 'justify-end' : 'justify-start')}><div className={clsx('max-w-[78%] rounded-lg px-4 py-3 text-sm leading-6', side === 'patient' ? 'bg-[#8a37ff] text-white' : 'border border-slate-200 bg-white text-slate-700')}><p className="mb-1 text-[10px] font-extrabold uppercase tracking-[.06em] opacity-65">{side}</p>{text}</div></div>
}

function DownloadIcon() {
  return <FiDownload />
}
