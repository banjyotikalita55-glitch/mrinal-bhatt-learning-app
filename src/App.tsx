import { useEffect, useMemo, useState } from 'react'
import './App.css'

type ResourceKind = 'Notes' | 'PYQ' | 'Books' | 'Quiz' | 'Video'
type Page = 'Overview' | 'Resources' | 'Practice' | 'AI tutor'
type Resource = {
  title: string
  subject: string
  kind: ResourceKind
  grade: string
  detail: string
  icon: string
  tint: string
}
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

const grades = ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12']
const streams = ['Science · PCM', 'Science · PCB', 'Commerce', 'Humanities']
const entranceExams = ['JEE Main', 'JEE Advanced', 'NEET UG', 'CUET', 'WBJEE', 'CLAT', 'NDA', 'NIFT']
const coreSubjects: Record<string, string[]> = {
  'Class 6': ['Mathematics', 'Science', 'English', 'Social Science', 'Bengali', 'Computer Studies'],
  'Class 7': ['Mathematics', 'Science', 'English', 'Social Science', 'Bengali', 'Computer Studies'],
  'Class 8': ['Mathematics', 'Science', 'English', 'Social Science', 'Bengali', 'Computer Studies'],
  'Class 9': ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History & Civics', 'Geography'],
  'Class 10': ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History & Civics', 'Geography'],
}
const streamSubjects: Record<string, string[]> = {
  'Science · PCM': ['Physics', 'Chemistry', 'Mathematics', 'English', 'Computer Science'],
  'Science · PCB': ['Physics', 'Chemistry', 'Biology', 'English', 'Psychology'],
  Commerce: ['Accountancy', 'Business Studies', 'Economics', 'Mathematics', 'English'],
  Humanities: ['History', 'Political Science', 'Geography', 'Psychology', 'English'],
}
const resourceKinds: ResourceKind[] = ['Notes', 'PYQ', 'Books', 'Quiz', 'Video']

const library: Resource[] = [
  { title: 'The Cell: Structure & Function', subject: 'Biology', kind: 'Notes', grade: 'Class 9', detail: 'A clear revision sheet covering cell organelles, plant and animal cells, and key diagrams.', icon: '✳', tint: 'mint' },
  { title: 'Motion and the Laws of Motion', subject: 'Physics', kind: 'Notes', grade: 'Class 11', detail: 'Definitions, formulae, solved examples, and a quick summary of Newton’s laws.', icon: '↗', tint: 'blue' },
  { title: 'JEE Main · Mathematics 2024', subject: 'Mathematics', kind: 'PYQ', grade: 'Class 12', detail: 'Previous-year questions on calculus, algebra, coordinate geometry, and their answer key.', icon: '⌗', tint: 'violet' },
  { title: 'NEET UG · Biology 2023', subject: 'Biology', kind: 'PYQ', grade: 'Class 12', detail: 'A practice set of previous-year biology questions with concise answer explanations.', icon: '❋', tint: 'mint' },
  { title: 'NCERT Mathematics · Part I', subject: 'Mathematics', kind: 'Books', grade: 'Class 10', detail: 'Textbook companion with chapter summaries and worked examples for revision.', icon: '▤', tint: 'amber' },
  { title: 'Chemical Bonding Challenge', subject: 'Chemistry', kind: 'Quiz', grade: 'Class 11', detail: '10 multiple-choice questions on ionic, covalent, and molecular bonding.', icon: '◎', tint: 'rose' },
  { title: 'Understanding Fractions', subject: 'Mathematics', kind: 'Video', grade: 'Class 6', detail: 'A short visual lesson on equivalent fractions, comparison, and operations.', icon: '▶', tint: 'blue' },
  { title: 'Constitution & Democracy', subject: 'Political Science', kind: 'Notes', grade: 'Class 12', detail: 'Key terms and a chapter map for citizenship, rights, and institutions.', icon: '▧', tint: 'amber' },
  { title: 'CUET General Test · Practice Set', subject: 'General Test', kind: 'Quiz', grade: 'Class 12', detail: 'Timed questions covering quantitative aptitude, reasoning, and general awareness.', icon: '◷', tint: 'violet' },
  { title: 'The Mughal Empire', subject: 'History', kind: 'Books', grade: 'Class 7', detail: 'A guided chapter reading with a timeline and important vocabulary.', icon: '▤', tint: 'rose' },
  { title: 'Electricity · Board Questions', subject: 'Physics', kind: 'PYQ', grade: 'Class 10', detail: 'Board-style questions on current, resistance, circuits, and power.', icon: '⌗', tint: 'blue' },
  { title: 'Microeconomics: First Steps', subject: 'Economics', kind: 'Notes', grade: 'Class 11', detail: 'A beginner-friendly guide to scarcity, choice, demand, and supply.', icon: '✳', tint: 'mint' },
]

const trustedSources = [
  { title: 'Khan Academy', label: 'Free lessons & practice', detail: 'Free self-paced lessons and practice in maths, science, computing, and more.', href: 'https://www.khanacademy.org/', icon: '▶', tone: 'mint' },
  { title: 'NCERT Textbooks', label: 'Official textbooks', detail: 'Find the official textbook PDFs by class, subject, and language.', href: 'https://ncert.nic.in/textbook.php', icon: '▤', tone: 'violet' },
  { title: 'ePathshala', label: 'Books & learning', detail: 'NCERT digital textbooks and learning materials for school students.', href: 'https://epathshala.nic.in/', icon: '▧', tone: 'mint' },
  { title: 'DIKSHA', label: 'Digital learning', detail: 'Explore curriculum-linked digital lessons and resources.', href: 'https://diksha.gov.in/explore', icon: '✳', tone: 'amber' },
  { title: 'CBSE Academic', label: 'Curriculum & sample papers', detail: 'Official curriculum, sample question papers, and assessment resources.', href: 'https://cbseacademic.nic.in/', icon: '⌗', tone: 'blue' },
  { title: 'JEE Main · NTA', label: 'Official exam portal', detail: 'Exam notices, information bulletins, and candidate resources from NTA.', href: 'https://jeemain.nta.nic.in/', icon: '◎', tone: 'violet' },
  { title: 'NEET UG · NTA', label: 'Official exam portal', detail: 'NEET UG notices, information, and official candidate resources.', href: 'https://neet.nta.nic.in/', icon: '✳', tone: 'mint' },
  { title: 'CUET UG · NTA', label: 'Official exam portal', detail: 'CUET UG notifications, syllabus, and official examination resources.', href: 'https://cuet.nta.nic.in/', icon: '▤', tone: 'amber' },
  { title: 'JEE Advanced Archive', label: 'Past exam papers', detail: 'Browse official JEE Advanced past question papers and answer keys.', href: 'https://jeeadv.ac.in/archive.html', icon: '◎', tone: 'rose' },
  { title: 'National Testing Agency', label: 'Entrance exams', detail: 'Official notices and exam information for NTA-conducted entrance tests.', href: 'https://nta.ac.in/', icon: '↗', tone: 'blue' },
]

const quizQuestions = [
  { prompt: 'Which organelle is known as the powerhouse of the cell?', choices: ['Nucleus', 'Mitochondrion', 'Ribosome', 'Vacuole'], answer: 1 },
  { prompt: 'What is the SI unit of force?', choices: ['Joule', 'Watt', 'Newton', 'Pascal'], answer: 2 },
  { prompt: 'Which gas do plants absorb during photosynthesis?', choices: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], answer: 2 },
]

const kindIcons: Record<ResourceKind, string> = { Notes: '✳', PYQ: '⌗', Books: '▤', Quiz: '◎', Video: '▶' }

function App() {
  const [page, setPage] = useState<Page>('Overview')
  const [grade, setGrade] = useState('Class 10')
  const [stream, setStream] = useState(streams[0])
  const [exam, setExam] = useState(entranceExams[0])
  const [subject, setSubject] = useState('All subjects')
  const [kind, setKind] = useState<ResourceKind | 'All'>('All')
  const [search, setSearch] = useState('')
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null)
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState<{ from: 'student' | 'tutor'; text: string }[]>([
    { from: 'tutor', text: 'Hi! I’m your study buddy. Ask me a question, or try “Explain Newton’s second law” to get started.' },
  ])
  const [quizActive, setQuizActive] = useState(false)
  const [quizComplete, setQuizComplete] = useState(false)
  const [quizIndex, setQuizIndex] = useState(0)
  const [quizChoice, setQuizChoice] = useState<number | null>(null)
  const [quizScore, setQuizScore] = useState(0)
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null)
  const [shareStatus, setShareStatus] = useState('')

  useEffect(() => {
    const handleInstallPrompt = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as InstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handleInstallPrompt)
    return () => window.removeEventListener('beforeinstallprompt', handleInstallPrompt)
  }, [])

  const subjects = grade === 'Class 11' || grade === 'Class 12'
    ? streamSubjects[stream]
    : coreSubjects[grade]
  const filteredResources = useMemo(() => library.filter((item) => {
    const matchesText = `${item.title} ${item.subject} ${item.kind} ${item.grade}`.toLowerCase().includes(search.toLowerCase())
    return matchesText && (kind === 'All' || item.kind === kind) &&
      (subject === 'All subjects' || item.subject === subject) &&
      (page !== 'Overview' || item.grade === grade || item.grade === 'Class 12')
  }), [grade, kind, page, search, subject])

  const sendQuestion = () => {
    const question = chatInput.trim()
    if (!question) return
    const lower = question.toLowerCase()
    let response = 'That’s a thoughtful question. Try breaking it into smaller steps: identify what you know, what you need to find, and which concept connects them. Add your class and subject for a more focused explanation.'
    if (lower.includes('newton') || lower.includes('force')) {
      response = 'Newton’s second law says the net force on an object equals its mass times its acceleration: F = ma. For example, pushing a light cart gives it more acceleration than pushing a heavy cart with the same force. The SI unit of force is the newton (N).'
    } else if (lower.includes('photosynthesis') || lower.includes('plant')) {
      response = 'Photosynthesis is how green plants make glucose using light energy. In simple form: carbon dioxide + water → glucose + oxygen (in the presence of sunlight and chlorophyll). The leaves take in carbon dioxide through tiny pores called stomata.'
    } else if (lower.includes('fraction') || lower.includes('math')) {
      response = 'Let’s solve it step by step. For fractions, first check whether the denominators are the same. If they are, add or subtract the numerators; if not, find a common denominator. Share the exact problem and I’ll walk through it with you.'
    } else if (lower.includes('cell') || lower.includes('mitochond')) {
      response = 'A cell is the basic unit of life. The mitochondria release usable energy from food through cellular respiration, which is why they’re often called the cell’s “powerhouse.” The nucleus stores most of the cell’s genetic information.'
    }
    setChatMessages((messages) => [...messages, { from: 'student', text: question }, { from: 'tutor', text: response }])
    setChatInput('')
  }

  const answerQuiz = (choice: number) => {
    if (quizChoice !== null) return
    setQuizChoice(choice)
    if (choice === quizQuestions[quizIndex].answer) setQuizScore((score) => score + 1)
  }

  const nextQuizQuestion = () => {
    if (quizIndex === quizQuestions.length - 1) {
      setQuizActive(false)
      setQuizComplete(true)
      setPage('Practice')
      return
    }
    setQuizIndex((index) => index + 1)
    setQuizChoice(null)
  }

  const openQuiz = () => {
    setQuizIndex(0)
    setQuizChoice(null)
    setQuizScore(0)
    setQuizComplete(false)
    setQuizActive(true)
  }

  const shareApp = async () => {
    const shareData = { title: 'Mrinal ভট্ট — Learning space', text: 'Study, practice, and explore learning resources with Mrinal ভট্ট.', url: window.location.href }
    if (navigator.share) {
      try {
        await navigator.share(shareData)
        setShareStatus('Thanks for sharing!')
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(shareData.url)
      setShareStatus('App link copied to clipboard.')
    } catch {
      setShareStatus('Copy this link from your browser address bar to share the app.')
    }
  }

  const installApp = async () => {
    if (!installPrompt) {
      setShareStatus('In Chrome, open ⋮ and choose “Install app” or “Add to Home screen”.')
      return
    }
    try {
      await installPrompt.prompt()
      const result = await installPrompt.userChoice
      setShareStatus(result.outcome === 'accepted' ? 'Mrinal ভট্ট is being installed.' : 'You can install it later from Chrome.')
      setInstallPrompt(null)
    } catch {
      setShareStatus('Chrome could not start installation. Use the browser menu to install the app.')
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setPage('Overview') }}>
          <span className="brand-mark">ম</span>
          <span className="brand-name">Mrinal <b>ভট্ট</b></span>
        </a>
        <div className="sidebar-caption">LEARN</div>
        <nav className="main-nav" aria-label="Main navigation">
          {([
            ['Overview', '⌂'],
            ['Resources', '▤'],
            ['Practice', '◎'],
            ['AI tutor', '✧'],
          ] as [Page, string][]).map(([label, icon]) => (
            <button key={label} className={`nav-link ${page === label ? 'nav-active' : ''}`} onClick={() => { setPage(label); setQuizActive(false) }}>
              <span className="nav-icon">{icon}</span>{label}
              {label === 'AI tutor' && <span className="new-pill">AI</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help-icon">?</div>
          <strong>Keep learning</strong>
          <p>Small steps every day add up.</p>
          <div className="week-dots"><i /><i /><i /><i /><i /><i /><i /></div>
          <span className="week-caption">Your weekly streak</span>
        </div>
        <div className="sidebar-user"><span className="user-avatar">S</span><span><b>Student</b><small>{grade} learner</small></span><span className="user-menu">···</span></div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark">ম</span><b>Mrinal ভট্ট</b></div>
          <div className="breadcrumbs"><span>Learning space</span><span className="crumb-slash">/</span><b>{page}</b></div>
          <div className="header-controls">
            <label className="grade-select"><span className="select-cap">MY CLASS</span><select value={grade} onChange={(event) => { setGrade(event.target.value); setSubject('All subjects') }}>{grades.map((item) => <option key={item}>{item}</option>)}</select></label>
            <button className="utility-button install-button" onClick={installApp} aria-label="Install app"><span>⇩</span><b>Install</b></button>
            <button className="utility-button share-button" onClick={shareApp} aria-label="Share app"><span>↗</span><b>Share</b></button>
            <button className="header-avatar" aria-label="Student profile">S</button>
          </div>
        </header>

        <div className="page-wrap">
          {page === 'Overview' && (
            <>
              <section className="welcome-row">
                <div>
                  <p className="date-line">YOUR LEARNING SPACE <span>✦</span> {grade.toUpperCase()}</p>
                  <h1>Good morning, Student <span className="wave">✦</span></h1>
                  <p className="welcome-sub">A little learning today goes a long way. What would you like to explore?</p>
                </div>
                {(grade === 'Class 11' || grade === 'Class 12') && (
                  <label className="stream-select"><span>YOUR STREAM</span><select value={stream} onChange={(event) => { setStream(event.target.value); setSubject('All subjects') }}>{streams.map((item) => <option key={item}>{item}</option>)}</select></label>
                )}
              </section>

              <section className="hero-panel">
                <div className="hero-copy">
                  <span className="hero-tag">A FRESH START</span>
                  <h2>Curiosity is your<br />superpower.</h2>
                  <p>Explore a topic, practice a little, and get one step closer to your goals.</p>
                  <button className="hero-button" onClick={() => setPage('Resources')}>Explore your library <span>→</span></button>
                </div>
                <div className="hero-illustration" aria-hidden="true">
                  <div className="orbit orbit-one" /><div className="orbit orbit-two" />
                  <div className="book-stack"><div className="book book-back" /><div className="book book-mid" /><div className="book book-front"><span>learn<br />something<br />new</span></div></div>
                  <span className="sparkle sparkle-a">✦</span><span className="sparkle sparkle-b">✳</span><span className="float-note">A+<small>keep going</small></span>
                </div>
                <div className="hero-counter"><b>01</b><span> / 03</span><i /></div>
              </section>

              <section className="section-block">
                <div className="section-heading"><div><p className="section-kicker">PICK UP WHERE YOU LEFT OFF</p><h2>Explore by subject</h2></div><button className="text-button" onClick={() => setPage('Resources')}>All subjects <span>→</span></button></div>
                <div className="subject-grid">
                  {subjects.slice(0, 4).map((item, index) => (
                    <button className={`subject-card subject-${index}`} key={item} onClick={() => { setSubject(item); setPage('Resources') }}>
                      <span className="subject-icon">{['∑', '⚛', '▤', '✿'][index]}</span>
                      <span className="subject-info"><b>{item}</b><small>{[12, 8, 6, 9][index]} study resources</small></span>
                      <span className="subject-arrow">↗</span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="section-block resource-section">
                <div className="section-heading"><div><p className="section-kicker">HANDPICKED FOR YOU</p><h2>Popular resources</h2></div><button className="text-button" onClick={() => setPage('Resources')}>Browse library <span>→</span></button></div>
                <ResourceGrid resources={filteredResources.slice(0, 3)} onOpen={setSelectedResource} />
              </section>

              <section className="entrance-banner">
                <div className="entrance-icon">✧</div><div><span>THINKING AHEAD?</span><h2>Prepare for your next big goal.</h2><p>Find practice and previous-year questions for popular entrance exams.</p></div>
                <label className="exam-select"><span>EXPLORE AN EXAM</span><select value={exam} onChange={(event) => setExam(event.target.value)}>{entranceExams.map((item) => <option key={item}>{item}</option>)}</select></label>
              </section>
            </>
          )}

          {page === 'Resources' && (
            <section className="library-page">
              <div className="page-title-row"><div><p className="section-kicker">YOUR STUDY SHELF</p><h1>Resource library</h1><p className="welcome-sub">Notes, books, past papers and practice for every step of your learning.</p></div><div className="resource-count"><b>{filteredResources.length}</b><span>resources</span></div></div>
              {(grade === 'Class 11' || grade === 'Class 12') && <label className="stream-select library-stream"><span>YOUR STREAM</span><select value={stream} onChange={(event) => setStream(event.target.value)}>{streams.map((item) => <option key={item}>{item}</option>)}</select></label>}
              <div className="library-toolbar">
                <label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search notes, books, PYQs..." /></label>
                <label className="filter-select"><span>SUBJECT</span><select value={subject} onChange={(event) => setSubject(event.target.value)}><option>All subjects</option>{subjects.map((item) => <option key={item}>{item}</option>)}<option>General Test</option></select></label>
              </div>
              <div className="filter-tabs" aria-label="Resource type filters">
                {(['All', ...resourceKinds] as const).map((item) => <button key={item} className={kind === item ? 'filter-active' : ''} onClick={() => setKind(item)}>{item === 'All' ? 'Everything' : item}<span>{item === 'All' ? library.length : library.filter((resource) => resource.kind === item).length}</span></button>)}
              </div>
              <div className="trusted-sources">
                <div className="section-heading"><div><p className="section-kicker">OFFICIAL STUDY PORTALS</p><h2>Find trusted books & papers</h2></div><span className="source-note">Opens the publisher’s website</span></div>
                <div className="source-grid">{trustedSources.map((source) => <article className="source-card" key={source.title}><span className={`source-icon source-${source.tone}`}>{source.icon}</span><div className="source-card-body"><span>{source.label}</span><h3>{source.title}</h3><p>{source.detail}</p><a href={source.href} target="_blank" rel="noreferrer">Visit official source <span>↗</span></a></div></article>)}</div>
              </div>
              {filteredResources.length > 0 ? <ResourceGrid resources={filteredResources} onOpen={setSelectedResource} /> : <div className="empty-state"><span>⌕</span><h3>No resources found</h3><p>Try a different search or clear a filter.</p><button className="text-button" onClick={() => { setSearch(''); setSubject('All subjects'); setKind('All') }}>Clear filters</button></div>}
            </section>
          )}

          {page === 'Practice' && (
            <section className="practice-page">
              <div className="page-title-row"><div><p className="section-kicker">PRACTICE MAKES PROGRESS</p><h1>Practice & prepare</h1><p className="welcome-sub">Build confidence with quick quizzes and entrance-exam practice.</p></div></div>
              {quizComplete && <div className="quiz-result-banner"><span>✓</span><div><b>Quick practice complete</b><small>You got {quizScore} out of {quizQuestions.length} questions right.</small></div><button onClick={openQuiz}>Try again ↻</button></div>}
              <div className="practice-highlight"><div className="practice-highlight-icon">◎</div><div><span>QUICK PRACTICE · 3 QUESTIONS</span><h2>Science warm-up</h2><p>A short mixed-topic quiz with instant explanations. No pressure, just practice.</p><button className="primary-button" onClick={openQuiz}>Start a quick quiz <span>→</span></button></div><div className="practice-side-art">3<small>questions</small></div></div>
              <div className="section-heading practice-heading"><div><p className="section-kicker">ENTRANCE PREPARATION</p><h2>Choose your goal</h2></div></div>
              <div className="exam-grid">{entranceExams.map((item, index) => <button className="exam-card" key={item} onClick={() => setExam(item)}><span className={`exam-icon exam-${index % 4}`}>{['⌘', '⚛', '✳', '▤'][index % 4]}</span><span><b>{item}</b><small>{item === exam ? 'Selected exam' : 'Practice sets & PYQs'}</small></span><span className="subject-arrow">↗</span></button>)}</div>
              <div className="notice-box"><span>ⓘ</span><p>Exam collections are a starter shelf. Add verified board and entrance-exam papers to your project data before using them for formal preparation.</p></div>
            </section>
          )}

          {page === 'AI tutor' && (
            <section className="tutor-page">
              <div className="page-title-row"><div><p className="section-kicker">ASK WITHOUT HESITATION</p><h1>Your AI study buddy</h1><p className="welcome-sub">Get a simple explanation, then keep asking until it clicks.</p></div><span className="tutor-badge">✧ AI TUTOR</span></div>
              <div className="tutor-layout">
                <div className="chat-card">
                  <div className="chat-header"><span className="tutor-avatar">✧</span><span><b>Study buddy</b><small><i /> Ready to help · {grade}</small></span><span className="chat-menu">···</span></div>
                  <div className="chat-messages" aria-live="polite">
                    {chatMessages.map((message, index) => <div key={index} className={`chat-row ${message.from === 'student' ? 'chat-student' : ''}`}><span className="chat-face">{message.from === 'student' ? 'S' : '✧'}</span><div className="chat-bubble">{message.text}</div></div>)}
                  </div>
                  <div className="chat-compose"><textarea value={chatInput} onChange={(event) => setChatInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendQuestion() } }} placeholder="Ask a question... (e.g. Explain Newton’s second law)" rows={2} /><button aria-label="Send question" disabled={!chatInput.trim()} onClick={sendQuestion}>↑</button><small>Enter to send · Shift + Enter for a new line</small></div>
                </div>
                <aside className="tutor-side"><div className="tutor-tip"><span>✦ A GOOD QUESTION</span><h3>Start with what’s confusing.</h3><p>Share the exact step, word, or idea that feels tricky. We’ll take it one piece at a time.</p></div><div className="suggestion-card"><p>TRY ASKING</p>{['Explain Newton’s second law', 'How does photosynthesis work?', 'Help me understand fractions'].map((prompt) => <button key={prompt} onClick={() => { setChatInput(prompt); setChatMessages((messages) => [...messages, { from: 'student', text: prompt }, { from: 'tutor', text: prompt.includes('Newton') ? 'Newton’s second law says the net force on an object equals its mass times its acceleration: F = ma. For example, pushing a light cart gives it more acceleration than pushing a heavy cart with the same force.' : prompt.includes('photosynthesis') ? 'Photosynthesis is how green plants make glucose using light energy. In simple form: carbon dioxide + water → glucose + oxygen (in the presence of sunlight and chlorophyll).' : 'For fractions, first check whether the denominators are the same. If they are, add or subtract the numerators; if not, find a common denominator. Share a problem and we’ll solve it together.' }]) }}>{prompt}<span>↗</span></button>)}</div></aside>
              </div>
              <p className="ai-disclaimer">The tutor uses sample, on-device explanations in this demo. Verify important answers with your teacher or textbook.</p>
            </section>
          )}
        </div>
      </main>

      {selectedResource && <div className="modal-backdrop" role="presentation" onClick={() => setSelectedResource(null)}><article className="resource-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={(event) => event.stopPropagation()}><button className="modal-close" aria-label="Close resource" onClick={() => setSelectedResource(null)}>×</button><span className={`resource-icon tint-${selectedResource.tint}`}>{selectedResource.icon}</span><span className="resource-type">{selectedResource.kind} · {selectedResource.grade}</span><h2 id="modal-title">{selectedResource.title}</h2><p>{selectedResource.detail}</p><div className="modal-subject">Subject <b>{selectedResource.subject}</b></div><div className="modal-placeholder"><span>✎</span><p>Resource preview</p><small>This sample shelf is ready for your lesson content.</small></div><button className="primary-button modal-action" onClick={() => setSelectedResource(null)}>Done <span>✓</span></button></article></div>}

      {quizActive && <div className="modal-backdrop"><article className="quiz-modal" role="dialog" aria-modal="true" aria-labelledby="quiz-title"><div className="quiz-modal-top"><span>QUICK PRACTICE</span><button aria-label="Close quiz" onClick={() => setQuizActive(false)}>×</button></div><div className="quiz-progress"><i style={{ width: `${((quizIndex + 1) / quizQuestions.length) * 100}%` }} /></div><p className="quiz-count">QUESTION {quizIndex + 1} OF {quizQuestions.length}</p><h2 id="quiz-title">{quizQuestions[quizIndex].prompt}</h2><div className="quiz-choices">{quizQuestions[quizIndex].choices.map((choice, index) => <button key={choice} disabled={quizChoice !== null} className={`${quizChoice === index ? 'choice-selected' : ''} ${quizChoice !== null && index === quizQuestions[quizIndex].answer ? 'choice-correct' : ''}`} onClick={() => answerQuiz(index)}><span>{String.fromCharCode(65 + index)}</span>{choice}</button>)}</div>{quizChoice !== null && <><p className="quiz-feedback">{quizChoice === quizQuestions[quizIndex].answer ? 'That’s right!' : `Not quite — the answer is ${quizQuestions[quizIndex].choices[quizQuestions[quizIndex].answer]}.`}</p><button className="primary-button quiz-next" onClick={nextQuizQuestion}>{quizIndex === quizQuestions.length - 1 ? `See result · ${quizScore}/${quizQuestions.length}` : 'Next question'} <span>→</span></button></>}</article></div>}
      {shareStatus && <div className="status-toast" role="status">{shareStatus}<button onClick={() => setShareStatus('')} aria-label="Dismiss message">×</button></div>}
    </div>
  )
}

function ResourceGrid({ resources, onOpen }: { resources: Resource[]; onOpen: (resource: Resource) => void }) {
  return <div className="resource-grid">{resources.map((item) => <article className="resource-card" key={item.title}><div className={`resource-icon tint-${item.tint}`}>{item.icon || kindIcons[item.kind]}</div><div className="resource-card-meta"><span>{item.kind}</span><span>·</span><span>{item.grade}</span></div><h3>{item.title}</h3><p>{item.subject} <span>·</span> Learning resource</p><button onClick={() => onOpen(item)}>Open resource <span>→</span></button></article>)}</div>
}

export default App
