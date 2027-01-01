import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import './AdmitFlow.css'

type DocumentStatus = 'pending' | 'verified' | 'rejected'
type View = 'application' | 'documents' | 'staff'
type ApplicationForm = {
  firstName: string
  lastName: string
  email: string
  phone: string
  dateOfBirth: string
  address: string
  course: string
  quota: string
  academicYear: string
  schoolName: string
  pcbTotal: string
  englishResult: string
}
type ApplicantDocument = {
  id: string
  title: string
  required: boolean
  fileName: string
  uploadedAt: string
  status: DocumentStatus
  rejectionReason?: string
}
type SavedState = { form: ApplicationForm; documents: ApplicantDocument[]; submitted: boolean }

const STORAGE_KEY = 'admitflow-demo-v1'
const allowedExtensions = ['pdf', 'jpg', 'jpeg', 'png']
const maxFileSize = 2 * 1024 * 1024

const initialForm: ApplicationForm = {
  firstName: 'Maya',
  lastName: 'Thomas',
  email: 'maya.thomas@example.com',
  phone: '+91 98765 43210',
  dateOfBirth: '2007-04-18',
  address: 'Kottayam, Kerala',
  course: 'B.Sc Nursing',
  quota: 'Merit',
  academicYear: '2026–27',
  schoolName: 'St. Mary’s Higher Secondary School',
  pcbTotal: '252',
  englishResult: '82',
}

const initialDocuments: ApplicantDocument[] = [
  { id: 'sslc', title: 'Class 10 certificate', required: true, fileName: 'maya-sslc-certificate.pdf', uploadedAt: '18 Dec 2026', status: 'verified' },
  { id: 'plus-two', title: 'Class 12 marksheet', required: true, fileName: 'higher-secondary-marks.pdf', uploadedAt: '19 Dec 2026', status: 'pending' },
  { id: 'transfer', title: 'Transfer certificate', required: true, fileName: '', uploadedAt: '', status: 'pending' },
  { id: 'identity', title: 'Photo identity proof', required: true, fileName: 'identity-proof.jpg', uploadedAt: '19 Dec 2026', status: 'rejected', rejectionReason: 'The image is cropped. Please upload the complete, readable front side.' },
  { id: 'photo', title: 'Recent passport photograph', required: true, fileName: 'passport-photo.png', uploadedAt: '19 Dec 2026', status: 'pending' },
  { id: 'supporting', title: 'Additional supporting document', required: false, fileName: '', uploadedAt: '', status: 'pending' },
]

function loadState(): SavedState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return JSON.parse(saved) as SavedState
  } catch {
    // Use the example state when browser storage is unavailable or invalid.
  }
  return { form: initialForm, documents: initialDocuments, submitted: false }
}

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const paths: Record<string, string> = {
    grid: 'M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z',
    file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h8',
    upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M17 8l-5-5-5 5 M12 3v12',
    check: 'm5 12 4 4L19 6',
    alert: 'M12 9v4 M12 17h.01 M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
    search: 'm21 21-4.3-4.3 M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z',
    chevron: 'm9 18 6-6-6-6',
    clock: 'M12 8v4l3 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z',
    shield: 'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z M9 12l2 2 4-4',
    close: 'M18 6 6 18 M6 6l12 12',
    menu: 'M4 6h16 M4 12h16 M4 18h16',
    plus: 'M12 5v14 M5 12h14',
    download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3',
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name] ?? paths.file} /></svg>
}

function StatusPill({ status }: { status: DocumentStatus }) {
  const label = status === 'verified' ? 'Verified' : status === 'rejected' ? 'Rejected' : 'In review'
  return <span className={`status-pill status-${status}`}><span className="status-dot" />{label}</span>
}

function App() {
  const [saved, setSaved] = useState<SavedState>(loadState)
  const [view, setView] = useState<View>('application')
  const [role, setRole] = useState<'applicant' | 'staff'>('applicant')
  const [filter, setFilter] = useState<'all' | DocumentStatus>('all')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const [rejecting, setRejecting] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({})
  const previewUrlsRef = useRef<Record<string, string>>({})

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)) } catch { /* Browser storage is only a demo convenience. */ }
  }, [saved])

  useEffect(() => () => Object.values(previewUrlsRef.current).forEach((url) => URL.revokeObjectURL(url)), [])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3600)
    return () => window.clearTimeout(timer)
  }, [notice])

  const counts = useMemo(() => ({
    pending: saved.documents.filter((item) => item.fileName && item.status === 'pending').length,
    verified: saved.documents.filter((item) => item.fileName && item.status === 'verified').length,
    rejected: saved.documents.filter((item) => item.fileName && item.status === 'rejected').length,
    uploaded: saved.documents.filter((item) => item.fileName).length,
  }), [saved.documents])

  const filteredDocuments = useMemo(() => saved.documents.filter((item) => {
    const matchesStatus = filter === 'all' || item.status === filter
    const matchesText = `${item.title} ${item.fileName}`.toLowerCase().includes(search.toLowerCase())
    return item.fileName && matchesStatus && matchesText
  }), [saved.documents, filter, search])

  function updateField(event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = event.target
    setSaved((current) => ({ ...current, form: { ...current.form, [name]: value } }))
  }

  function uploadDocument(id: string, file?: File) {
    if (!file) return
    const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
    const validMime = extension === 'pdf' ? file.type === 'application/pdf' : ['jpg', 'jpeg'].includes(extension) ? file.type === 'image/jpeg' : extension === 'png' && file.type === 'image/png'
    if (!allowedExtensions.includes(extension) || !validMime) {
      setNotice('Please choose a valid PDF, JPG, JPEG, or PNG file.')
      return
    }
    if (file.size > maxFileSize) {
      setNotice('Each document must be 2 MB or smaller.')
      return
    }
    const previousUrl = previewUrlsRef.current[id]
    if (previousUrl) URL.revokeObjectURL(previousUrl)
    const previewUrl = URL.createObjectURL(file)
    previewUrlsRef.current = { ...previewUrlsRef.current, [id]: previewUrl }
    setPreviewUrls((current) => ({ ...current, [id]: previewUrl }))
    setSaved((current) => ({
      ...current,
      documents: current.documents.map((item) => item.id === id
        ? { ...item, fileName: file.name, uploadedAt: new Intl.DateTimeFormat('en', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date()), status: 'pending', rejectionReason: undefined }
        : item),
    }))
    setNotice('Document added. It is now waiting for staff review.')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!saved.documents.some((item) => previewUrls[item.id])) {
      setView('documents')
      setNotice('Attach at least one document in this browser before submitting your application.')
      return
    }
    setSaved((current) => ({ ...current, submitted: true }))
    setNotice('Application submitted. Document decisions will appear in your checklist.')
  }

  function updateDocument(id: string, status: DocumentStatus, rejectionReason?: string) {
    setSaved((current) => ({
      ...current,
      documents: current.documents.map((item) => item.id === id ? { ...item, status, rejectionReason } : item),
    }))
    setRejecting(null)
    setReason('')
    setNotice(status === 'verified' ? 'Document marked as verified.' : 'Document rejected and reason shared with the applicant.')
  }

  function submitRejection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!rejecting || !reason.trim()) return
    updateDocument(rejecting, 'rejected', reason.trim())
  }

  const isStaff = role === 'staff'

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#home" aria-label="AdmitFlow home" onClick={() => { setRole('applicant'); setView('application') }}>
          <span className="brand-mark"><span /></span>
          <span className="brand-copy"><strong>admitflow</strong><small>ADMISSIONS PORTAL</small></span>
        </a>
        <div className="institution-switch"><span className="institution-icon">MH</span><span><b>Mercy Hills</b><small>College of Nursing</small></span><span className="switch-chevron">⌄</span></div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {isStaff ? (
            <button className={`nav-item ${view === 'staff' ? 'active' : ''}`} onClick={() => setView('staff')}><Icon name="grid" /><span>Review queue</span><span className="nav-count">{counts.pending}</span></button>
          ) : (
            <>
              <button className={`nav-item ${view === 'application' ? 'active' : ''}`} onClick={() => setView('application')}><Icon name="grid" /><span>My application</span></button>
              <button className={`nav-item ${view === 'documents' ? 'active' : ''}`} onClick={() => setView('documents')}><Icon name="file" /><span>My documents</span>{counts.rejected > 0 && <span className="nav-alert">{counts.rejected}</span>}</button>
            </>
          )}
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-help"><div className="help-icon">?</div><b>Need a hand?</b><p>Our admissions team is here to help you through the process.</p><button onClick={() => setNotice('Email admissions@mercyhills.edu for application support.')}>Contact admissions <Icon name="chevron" size={14} /></button></div>
        <button className="profile-chip" onClick={() => setNotice(isStaff ? 'Signed in as Office Staff · Demo mode' : 'Signed in as Maya Thomas · Demo mode')}>
          <span className="avatar">{isStaff ? 'AS' : 'MT'}</span><span><b>{isStaff ? 'Anu Sebastian' : 'Maya Thomas'}</b><small>{isStaff ? 'Admissions office' : 'Applicant'}</small></span><span className="more">···</span>
        </button>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="breadcrumb"><span>Admissions</span><Icon name="chevron" size={13} /><b>{isStaff ? 'Document review' : view === 'documents' ? 'My documents' : 'My application'}</b></div>
          <div className="top-actions"><span className="secure-label"><Icon name="shield" size={15} /> Demo portal</span><span className="top-divider" /><button className="role-switch" onClick={() => { setRole(isStaff ? 'applicant' : 'staff'); setView(isStaff ? 'application' : 'staff') }}><span className={`switch-track ${isStaff ? 'on' : ''}`}><i /></span>{isStaff ? 'Staff view' : 'Applicant view'} <span className="demo-tag">DEMO</span></button><button className="mobile-menu" aria-label="Open menu" onClick={() => setView(isStaff ? 'staff' : 'documents')}><Icon name="menu" /></button></div>
        </header>

        <main className="page-content">
          {isStaff ? (
            <>
              <div className="page-heading staff-heading"><div><div className="eyebrow">ADMISSIONS OFFICE <span className="eyebrow-line" /></div><h1>Document review</h1><p>Review each applicant document and share clear next steps.</p></div><div className="heading-meta"><span className="live-dot" /> Updated just now</div></div>
              <div className="staff-stats">
                <div className="stat-card stat-highlight"><div className="stat-top"><span>Waiting for review</span><span className="stat-icon amber"><Icon name="clock" /></span></div><strong>{counts.pending}</strong><small>documents in your queue</small></div>
                <div className="stat-card"><div className="stat-top"><span>Verified</span><span className="stat-icon green"><Icon name="check" /></span></div><strong>{counts.verified}</strong><small>documents approved</small></div>
                <div className="stat-card"><div className="stat-top"><span>Needs attention</span><span className="stat-icon red"><Icon name="alert" /></span></div><strong>{counts.rejected}</strong><small>returned to applicant</small></div>
                <div className="stat-note"><div className="note-mark"><Icon name="shield" size={17} /></div><div><b>Review with care</b><p>Only review documents needed for the application. Medical records are restricted to authorized medical staff.</p></div></div>
              </div>
              <section className="review-panel">
                <div className="panel-heading"><div><h2>Applicant documents</h2><p>{filteredDocuments.length} {filteredDocuments.length === 1 ? 'document' : 'documents'} shown · one decision per document</p></div><button className="export-btn" onClick={() => setNotice('Queue export is available in the connected admissions system.')}><Icon name="download" size={16} /> Export queue</button></div>
                <div className="filters-row"><div className="search-box"><Icon name="search" size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search applicant or document" aria-label="Search applicant or document" /></div><div className="filter-tabs" role="group" aria-label="Filter documents">{(['all', 'pending', 'verified', 'rejected'] as const).map((value) => <button key={value} className={filter === value ? 'selected' : ''} onClick={() => setFilter(value)}>{value === 'all' ? 'All documents' : value === 'pending' ? 'In review' : value === 'verified' ? 'Verified' : 'Needs attention'}{value === 'pending' && <span>{counts.pending}</span>}</button>)}</div></div>
                <div className="review-list">
                  {filteredDocuments.length === 0 ? <div className="empty-state"><span className="empty-icon"><Icon name="file" size={23} /></span><b>No documents found</b><p>Try a different search or status filter.</p></div> : filteredDocuments.map((item) => (
                    <article className="review-row" key={item.id}>
                      <div className="applicant-avatar">MT</div><div className="review-person"><b>Maya Thomas <span className="app-number">AF-2026-0148</span></b><small>B.Sc Nursing <span>·</span> Merit quota <span>·</span> Applied 19 Dec 2026</small></div>
                      <div className="review-document"><span className="file-tile"><Icon name="file" size={17} /></span><span><b>{item.title}</b><small>{item.fileName} <span>·</span> {item.uploadedAt}</small>{previewUrls[item.id] ? <a className="file-preview-link" href={previewUrls[item.id]} target="_blank" rel="noreferrer">Open uploaded file ↗</a> : <small className="file-preview-note">Example file name · upload a file in this browser to preview</small>}</span></div>
                      <div className="review-actions"><StatusPill status={item.status} /><div className="decision-actions"><button className="verify-btn" onClick={() => updateDocument(item.id, 'verified')}><Icon name="check" size={15} /> Verify</button><button className="reject-btn" onClick={() => { setRejecting(item.id); setReason('') }}>Reject</button></div></div>
                      {item.status === 'rejected' && item.rejectionReason && <div className="rejection-inline"><Icon name="alert" size={14} /><span><b>Reason shared:</b> {item.rejectionReason}</span></div>}
                    </article>
                  ))}
                </div>
                <div className="queue-footer"><span>Showing {filteredDocuments.length} of {counts.uploaded} uploaded documents</span><span><span className="status-dot status-dot-green" /> Queue updates as applicants upload replacements</span></div>
              </section>
              <p className="demo-footnote">Demo workspace · decisions are stored in this browser only</p>
            </>
          ) : view === 'documents' ? (
            <>
              <div className="page-heading"><div><div className="eyebrow">YOUR APPLICATION <span className="eyebrow-line" /></div><h1>My documents</h1><p>Upload clear copies and track each document’s review status.</p></div><div className="heading-meta"><span className="live-dot" /> Saved automatically</div></div>
              <div className="app-banner"><div className="banner-check"><Icon name="file" size={20} /></div><div><b>Application AF-2026-0148</b><p>{saved.form.course || 'Choose a course'} <span>·</span> {saved.form.academicYear} intake</p></div><span className="banner-status"><span className="status-dot" /> {saved.submitted ? 'Submitted' : 'In progress'}</span></div>
              <div className="documents-page-grid"><section className="document-panel"><div className="panel-heading"><div><h2>Document checklist</h2><p>{counts.uploaded} of {saved.documents.filter((doc) => doc.required).length} required documents uploaded</p></div><span className="checklist-count">{counts.verified}/{saved.documents.filter((doc) => doc.required).length} <small>verified</small></span></div><div className="checklist-progress"><span style={{ width: `${Math.min(100, (counts.verified / Math.max(1, saved.documents.filter((doc) => doc.required).length)) * 100)}%` }} /></div>
                <div className="document-list">{saved.documents.map((item) => <DocumentCard key={item.id} item={item} onUpload={uploadDocument} previewUrl={previewUrls[item.id]} />)}</div>
              </section><aside className="upload-aside"><div className="aside-icon"><Icon name="shield" size={21} /></div><h3>Demo upload preview</h3><p>Files stay in this browser and are only previewable in this session. They are not sent to staff or stored on a server.</p><div className="aside-rule" /><b>Accepted file types</b><p className="file-types">PDF, JPG, JPEG or PNG<br />Maximum size: 2 MB per file</p><div className="privacy-tag"><span /> Browser-only demo</div></aside></div>
              <p className="demo-footnote">Demo workspace · uploaded files are not sent to a server</p>
            </>
          ) : (
            <>
              <div className="page-heading"><div><div className="eyebrow">ADMISSIONS 2026–27 <span className="eyebrow-line" /></div><h1>Your application</h1><p>Complete your details and keep your documents ready for review.</p></div><div className="heading-meta"><span className="live-dot" /> Autosaved just now</div></div>
              <div className="welcome-strip"><div className="welcome-icon">✳</div><div><b>Welcome back, {saved.form.firstName || 'Applicant'}</b><p>Your progress is saved in this browser only. You can return and update your details anytime.</p></div><span className="app-reference">APPLICATION ID <b>AF-2026-0148</b></span></div>
              <div className="application-layout">
                <form className="form-column" onSubmit={handleSubmit}>
                  <section className="form-card"><div className="section-title"><span className="section-number">01</span><div><h2>Personal information</h2><p>Enter your details as they appear on your certificates.</p></div><span className="complete-check"><Icon name="check" size={15} /></span></div><div className="form-grid"><Field label="First name" name="firstName" value={saved.form.firstName} onChange={updateField} required /><Field label="Last name" name="lastName" value={saved.form.lastName} onChange={updateField} required /><Field label="Email address" name="email" type="email" value={saved.form.email} onChange={updateField} required /><Field label="Mobile number" name="phone" type="tel" value={saved.form.phone} onChange={updateField} required /><Field label="Date of birth" name="dateOfBirth" type="date" value={saved.form.dateOfBirth} onChange={updateField} required /><label className="field field-wide"><span>Residential address</span><textarea name="address" rows={2} value={saved.form.address} onChange={updateField} placeholder="House, street, city, state" /></label></div></section>
                  <section className="form-card"><div className="section-title"><span className="section-number">02</span><div><h2>Course &amp; academics</h2><p>Tell us which programme you’re applying for.</p></div><span className="complete-check"><Icon name="check" size={15} /></span></div><div className="form-grid"><label className="field"><span>Programme <i>*</i></span><select name="course" value={saved.form.course} onChange={updateField} required><option>B.Sc Nursing</option><option>GNM</option><option>Post Basic B.Sc Nursing</option></select></label><label className="field"><span>Admission quota <i>*</i></span><select name="quota" value={saved.form.quota} onChange={updateField} required><option>Merit</option><option>Management</option><option>NRI</option></select></label><Field label="Admission year" name="academicYear" value={saved.form.academicYear} onChange={updateField} /><Field label="School / board" name="schoolName" value={saved.form.schoolName} onChange={updateField} /><Field label="PCB total (out of 300)" name="pcbTotal" type="number" value={saved.form.pcbTotal} onChange={updateField} min="0" max="300" /><Field label="English result" name="englishResult" value={saved.form.englishResult} onChange={updateField} placeholder="Marks or Pass" /></div><div className="eligibility-note"><span className="note-icon"><Icon name="clock" size={16} /></span><span><b>Eligibility review pending</b><small>Final eligibility is confirmed by the admissions office against approved course rules.</small></span></div></section>
                  <div className="form-footer"><span><Icon name="shield" size={15} /> Demo only — profile saved in this browser</span><button className="primary-btn" type="submit">{saved.submitted ? 'Update application' : 'Submit application'} <Icon name="chevron" size={16} /></button></div>
                </form>
                <aside className="progress-column"><div className="progress-card"><div className="progress-card-head"><span>APPLICATION PROGRESS</span><span className="progress-ring">{Math.round(((saved.form.firstName && saved.form.email && saved.form.course ? 2 : 1) + counts.verified) / (saved.documents.length + 2) * 100)}%</span></div><h3>You’re off to a good start</h3><p>Finish your application and upload the required documents to move forward.</p><div className="progress-bar"><span style={{ width: `${Math.min(88, Math.max(20, counts.verified * 10 + 35))}%` }} /></div><div className="progress-steps"><div className="progress-step done"><span><Icon name="check" size={13} /></span><div><b>Personal information</b><small>Completed</small></div></div><div className="progress-step done"><span><Icon name="check" size={13} /></span><div><b>Course &amp; academics</b><small>Completed</small></div></div><div className={`progress-step ${counts.uploaded >= 4 ? 'done' : ''}`}><span>{counts.uploaded >= 4 ? <Icon name="check" size={13} /> : '3'}</span><div><b>Required documents</b><small>{counts.uploaded} of 5 uploaded</small></div></div><div className="progress-step"><span>4</span><div><b>Staff verification</b><small>{counts.pending} in review</small></div></div></div><button className="text-link" onClick={() => setView('documents')}>View document checklist <Icon name="chevron" size={15} /></button></div><div className="deadline-card"><span className="deadline-icon"><Icon name="clock" size={17} /></span><div><b>Application window</b><p>Check with the admissions office for the current submission deadline.</p></div></div></aside>
              </div>
              <p className="demo-footnote">Demo workspace · example profile shown · not connected to the college admissions system</p>
            </>
          )}
        </main>
      </div>

      {notice && <div className="toast" role="status"><span className="toast-check"><Icon name="check" size={15} /></span>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><Icon name="close" size={15} /></button></div>}
      {rejecting && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setRejecting(null) }}><form className="reject-modal" onSubmit={submitRejection} role="dialog" aria-modal="true" aria-labelledby="reject-title"><button type="button" className="modal-close" aria-label="Close" onClick={() => setRejecting(null)}><Icon name="close" /></button><span className="modal-symbol"><Icon name="alert" size={20} /></span><h2 id="reject-title">Request a new document</h2><p>Share a specific reason so the applicant knows exactly what to fix. They’ll see this note in their document checklist.</p><label className="field"><span>Reason for rejection <i>*</i></span><textarea autoFocus rows={4} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="For example: The document is blurry. Please upload a clearer copy." required minLength={5} /></label><div className="modal-actions"><button type="button" className="cancel-btn" onClick={() => setRejecting(null)}>Cancel</button><button className="danger-btn" type="submit" disabled={reason.trim().length < 5}>Reject document</button></div></form></div>}
    </div>
  )
}

function Field({ label, name, value, onChange, type = 'text', required = false, ...props }: { label: string; name: string; value: string; onChange: (event: ChangeEvent<HTMLInputElement>) => void; type?: string; required?: boolean; [key: string]: unknown }) {
  return <label className="field"><span>{label}{required && <i> *</i>}</span><input name={name} type={type} value={value} onChange={onChange} required={required} {...props} /></label>
}

function DocumentCard({ item, onUpload, previewUrl }: { item: ApplicantDocument; onUpload: (id: string, file?: File) => void; previewUrl?: string }) {
  const inputId = `file-${item.id}`
  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    onUpload(item.id, event.target.files?.[0])
    event.target.value = ''
  }
  return <article className={`document-card ${item.status === 'rejected' ? 'document-rejected' : ''}`}><span className={`doc-icon ${item.status === 'verified' ? 'doc-icon-verified' : item.status === 'rejected' ? 'doc-icon-rejected' : ''}`}><Icon name={item.status === 'verified' ? 'check' : item.status === 'rejected' ? 'alert' : 'file'} size={18} /></span><div className="doc-info"><div className="doc-name-line"><b>{item.title}</b>{item.required && <span className="required-tag">REQUIRED</span>}</div>{item.fileName ? <><div className="doc-file-name">{item.fileName} <span>·</span> {item.uploadedAt}</div>{previewUrl && <a className="file-preview-link" href={previewUrl} target="_blank" rel="noreferrer">Preview uploaded file ↗</a>}{item.status === 'rejected' && item.rejectionReason && <div className="reason-box"><b>Changes requested</b><p>{item.rejectionReason}</p></div>}</> : <div className="doc-file-name">No file uploaded yet</div>}</div><div className="doc-end">{item.fileName && <StatusPill status={item.status} />}<label className={`upload-btn ${item.status === 'rejected' ? 'replace-btn' : ''}`} htmlFor={inputId}><Icon name={item.fileName ? 'upload' : 'plus'} size={15} />{item.status === 'rejected' ? 'Replace' : item.fileName ? 'Change file' : 'Upload'}<input id={inputId} type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={handleFileChange} /></label></div></article>
}

export default App
