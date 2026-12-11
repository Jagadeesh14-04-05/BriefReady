
import { useState } from 'react'
import {
  FileText,
  Sparkles,
  ClipboardList,
  ShieldCheck,
  Zap,
  ArrowRight,
  CircleHelp,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Copy,
  Download,
  Pencil,
} from 'lucide-react'

import {
  analyzeRequest,
  type AnalysisItem,
  type AnalysisResult,
} from './services/analyzer'

import { verifyQuote } from './services/verifier'

function ResultCard({
  title,
  items,
  icon: Icon,
  colorClass,
  emptyMessage,
  onUpdate,
}: {
  title: string
  items: AnalysisItem[]
  icon: typeof CheckCircle2
  colorClass: string
  emptyMessage: string
  onUpdate: (index: number, value: string) => void
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <div className={`rounded-lg p-3 ${colorClass}`}>
          <Icon size={22} />
        </div>
        <div>
          <h3 className="font-bold">{title}</h3>
          <p className="text-xs text-slate-500">
            {items.length} item(s) identified
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-slate-500">{emptyMessage}</p>
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => (
            <div key={`${item.text}-${index}`} className="rounded-lg bg-slate-50 p-3">
              <label className="mb-2 block text-xs font-semibold text-slate-500">
                Requirement
              </label>
              <input
                value={item.text}
                onChange={(e) => onUpdate(index, e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold outline-none focus:border-blue-500"
              />

              {item.quote && (
                <p className="mt-2 border-l-2 border-blue-400 pl-3 text-sm italic text-slate-600">
                  "{item.quote}"
                </p>
              )}

              <p className="mt-2 text-xs leading-5 text-slate-500">
                {item.explanation}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function App() {
  const [request, setRequest] = useState('')
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
const [projectName, setProjectName] = useState('') 
 const [showBrief, setShowBrief] = useState(false)

  const sampleRequest =
    'Build a modern website for my clothing store quickly. I need product pages and an online payment option. My budget is flexible.'

  const handleAnalyze = () => {
    if (!request.trim()) {
      alert('Please enter a client request first.')
      return
    }

    const result = analyzeRequest(request)

    const verifiedResult: AnalysisResult = {
      ...result,
      confirmed: result.confirmed.filter((item) =>
        verifyQuote(request, item.quote)
      ),
      unclear: result.unclear.filter((item) =>
        item.quote ? verifyQuote(request, item.quote) : true
      ),
    }

    setAnalysis(verifiedResult)
    setShowBrief(false)
  }

  const updateItem = (
    category: 'confirmed' | 'unclear' | 'missing',
    index: number,
    value: string,
  ) => {
    if (!analysis) return

    const updatedItems = [...analysis[category]]
    updatedItems[index] = {
      ...updatedItems[index],
      text: value,
    }

    setAnalysis({
      ...analysis,
      [category]: updatedItems,
    })
    setShowBrief(false)
  }

  const updateQuestion = (index: number, value: string) => {
    if (!analysis) return

    const updatedQuestions = [...analysis.questions]
    updatedQuestions[index] = value

    setAnalysis({
      ...analysis,
      questions: updatedQuestions,
    })
    setShowBrief(false)
  }

  const handleSample = () => {
    setRequest(sampleRequest)
    setAnalysis(null)
    setShowBrief(false)
setProjectName('Electronics Store Website')
  }

  const handleClear = () => {
    setRequest('')
    setAnalysis(null)
    setShowBrief(false)
setProjectName('')  }

  const generateBrief = () => {
    setShowBrief(true)
  }

  
  
const getBriefText = () => {
  if (!analysis) return ''

  const deliverables = analysis.deliverables ?? []
  const features = analysis.features ?? []
  const constraints = analysis.constraints ?? []
  const resources = analysis.resources ?? []

  const requirements = [...deliverables, ...features]

  const acceptanceCriteria = requirements.map(
    (item) => `The project should include ${item.text}.`
  )

  return [
    'BRIEFREADY - PROJECT BRIEF',
    '================================',
    '',
    `PROJECT NAME: ${projectName}`,
    '',
    '1. PROJECT OVERVIEW',
    'This brief organizes the client request into structured project requirements. Details should be reviewed with the client before development.',
    '',
    '2. PROJECT DELIVERABLES',
    ...deliverables.map((item, index) => `${index + 1}. ${item.text}`),
    '',
    '3. REQUIRED FEATURES',
    ...features.map((item, index) => `${index + 1}. ${item.text}`),
    '',
    '4. PROJECT CONSTRAINTS',
    ...constraints.map((item, index) =>
      `${index + 1}. ${item.text}: ${item.quote}`
    ),
    '',
    '5. PROJECT RESOURCES',
    ...resources.map((item, index) =>
      `${index + 1}. ${item.text}: ${item.quote}`
    ),
    '',
    '6. ITEMS REQUIRING CLARIFICATION',
    ...analysis.unclear.map((item, index) => `${index + 1}. ${item.text}`),
    '',
    '7. MISSING REQUIREMENTS',
    ...analysis.missing.map((item, index) => `${index + 1}. ${item.text}`),
    '',
    '8. INITIAL ACCEPTANCE CHECKLIST',
    ...acceptanceCriteria.map((item, index) => `${index + 1}. ${item}`),
    '',
    '9. QUESTIONS FOR THE CLIENT',
    ...analysis.questions.map((question, index) => `${index + 1}. ${question}`),
    '',
    '10. ORIGINAL CLIENT REQUEST',
    request,
    '',
    'Note: This brief was generated using a rule-based prototype. All requirements and acceptance criteria must be reviewed with the client.',
  ].join('\n')
}



  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getBriefText())
      alert('Project brief copied successfully!')
    } catch {
      alert('Unable to copy. Please check browser permissions.')
    }
  }

  const handleDownload = () => {
    const blob = new Blob([getBriefText()], {
      type: 'text/plain;charset=utf-8',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `${projectName.replace(/[^a-z0-9]/gi, '_') || 'Project'}_Brief.txt`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2 text-white">
              <FileText size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold">BriefReady</h1>
              <p className="text-xs text-slate-500">
                Turn ideas into clear project briefs
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <span className="text-blue-600">Workspace</span>
<a
  href="#how-it-works"
  className="cursor-pointer transition hover:text-blue-600"
>
  How it works
</a>            <a
  href="#about"
  className="cursor-pointer transition hover:text-blue-600"
>
  About
</a>
          </div>

          <div className="flex items-center gap-2 rounded-full bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            Ready to use
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-14">

        <div className="mb-10 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
            <Sparkles size={16} />
Smart Project Assistant          </div>

          <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Every project starts with
            <span className="block text-blue-600">
              a clear understanding.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-500">
            Turn unclear client messages into structured project briefs.
            Identify missing details, avoid assumptions, and start every
            project with confidence.
          </p>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold">Client Request</h3>
              <p className="mt-1 text-sm text-slate-500">
                Paste your client's original message below.
              </p>
            </div>

            <div className="hidden rounded-lg bg-blue-50 p-3 text-blue-600 sm:block">
              <ClipboardList size={23} />
            </div>
          </div>

          <textarea
            value={request}
            onChange={(e) => {
              setRequest(e.target.value)
              setAnalysis(null)
              setShowBrief(false)
            }}
            placeholder="Paste your client's project request here..."
            className="min-h-48 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm leading-7 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={handleSample}
              className="text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              + Try a sample request
            </button>

            <button
              onClick={handleClear}
              className="flex items-center gap-2 text-sm text-slate-500 hover:text-red-600"
            >
              <RotateCcw size={15} />
              Clear
            </button>
          </div>

          <button
            onClick={handleAnalyze}
            className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700"
          >
            <Sparkles size={19} />
            Analyze Client Request
            <ArrowRight size={18} />
          </button>
        </section>

        {analysis && (
          <section className="mt-10 space-y-6">
            <div>
              <h2 className="text-2xl font-bold">Analysis Results</h2>
              <p className="mt-1 text-sm text-slate-500">
                Edit the extracted requirements before creating your brief.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                <p className="text-sm font-medium text-green-700">Confirmed</p>
                <p className="mt-2 text-3xl font-bold text-green-800">
                  {analysis.confirmed.length}
                </p>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-medium text-amber-700">Unclear</p>
                <p className="mt-2 text-3xl font-bold text-amber-800">
                  {analysis.unclear.length}
                </p>
              </div>

              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                <p className="text-sm font-medium text-blue-700">Missing</p>
                <p className="mt-2 text-3xl font-bold text-blue-800">
                  {analysis.missing.length}
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <ResultCard
                title="Confirmed Details"
                items={analysis.confirmed}
                icon={CheckCircle2}
                colorClass="bg-green-50 text-green-600"
                emptyMessage="No confirmed details identified."
                onUpdate={(index, value) => updateItem('confirmed', index, value)}
              />

              <ResultCard
                title="Unclear Information"
                items={analysis.unclear}
                icon={AlertCircle}
                colorClass="bg-amber-50 text-amber-600"
                emptyMessage="No unclear information identified."
                onUpdate={(index, value) => updateItem('unclear', index, value)}
              />

              <ResultCard
                title="Missing Requirements"
                items={analysis.missing}
                icon={CircleHelp}
                colorClass="bg-blue-50 text-blue-600"
                emptyMessage="No missing requirements identified."
                onUpdate={(index, value) => updateItem('missing', index, value)}
              />

              <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-3">
                  <div className="rounded-lg bg-purple-50 p-3 text-purple-600">
                    <ClipboardList size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold">Clarification Questions</h3>
                    <p className="text-xs text-slate-500">
                      Edit questions before sharing with your client.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {analysis.questions.map((question, index) => (
                    <textarea
                      key={index}
                      value={question}
                      onChange={(e) => updateQuestion(index, e.target.value)}
                      rows={2}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-blue-500"
                    />
                  ))}
                </div>
              </section>
            </div>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <Pencil size={20} className="text-blue-600" />
                <h3 className="text-lg font-bold">Project Brief Generator</h3>
              </div>

              <label className="mb-2 block text-sm font-semibold">
                Project Name
              </label>

              <input
                value={projectName}
                onChange={(e) => {
                  setProjectName(e.target.value)
                  setShowBrief(false)
                }}
                placeholder="Enter project name"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />

              <button
                onClick={generateBrief}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
              >
                <FileText size={18} />
                Generate Project Brief
              </button>

              {showBrief && (
                <div className="mt-6 rounded-xl border border-blue-100 bg-slate-50 p-5">
                  <h3 className="mb-4 text-xl font-bold text-slate-900">
                    {projectName || 'Project Brief'}
                  </h3>

                  <div className="space-y-5 text-sm">
  <div>
    <h4 className="mb-2 font-bold text-blue-700">
      1. Project Overview
    </h4>
    <p className="leading-6 text-slate-600">
      This brief organizes the client's request into confirmed
      requirements, unclear information, and missing details.
      All requirements should be reviewed before development.
    </p>
  </div>

  <div>
    <h4 className="mb-2 font-bold text-slate-800">
      2. Project Scope and Deliverables
    </h4>
    {analysis.confirmed.map((item, index) => (
      <p key={index} className="mb-1 text-slate-700">
        {index + 1}. {item.text}
      </p>
    ))}
  </div>

                    <div>
                      <h4 className="mb-2 font-bold text-green-700">
                        Confirmed Requirements
                      </h4>
                      {analysis.confirmed.map((item, index) => (
                        <p key={index} className="mb-1 text-slate-700">
                          ✓ {item.text}
                        </p>
                      ))}
                    </div>

                    <div>
                      <h4 className="mb-2 font-bold text-amber-700">
                        Items Requiring Clarification
                      </h4>
                      {analysis.unclear.map((item, index) => (
                        <p key={index} className="mb-1 text-slate-700">
                          • {item.text}
                        </p>
                      ))}
                    </div>

                    <div>
                      <h4 className="mb-2 font-bold text-blue-700">
                        Missing Requirements
                      </h4>
                      {analysis.missing.map((item, index) => (
                        <p key={index} className="mb-1 text-slate-700">
                          • {item.text}
                        </p>
                      ))}
                    </div>
                                          <div>
                      <h4 className="mb-2 font-bold text-purple-700">
                        Initial Acceptance Checklist
                      </h4>
                      {analysis.confirmed.map((item, index) => (
                        <p key={index} className="mb-2 text-slate-700">
                          □ The completed project should include: {item.text}.
                        </p>
                      ))}
                      <p className="mt-2 text-xs text-slate-500">
                        These preliminary criteria must be reviewed and agreed upon with the client.
                      </p>
                    </div>
                    <div>
                      <h4 className="mb-2 font-bold text-slate-800">
                        Questions for the Client
                      </h4>
                      {analysis.questions.map((question, index) => (
                        <p key={index} className="mb-2 text-slate-700">
                          {index + 1}. {question}
                        </p>
                      ))}
                    </div>

                    <div>
                      <h4 className="mb-2 font-bold text-slate-800">
                        Original Client Request
                      </h4>
                      <p className="whitespace-pre-wrap text-slate-600">
                        {request}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      onClick={handleCopy}
                      className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      <Copy size={16} />
                      Copy Brief
                    </button>

                    <button
                      onClick={handleDownload}
                      className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Download size={16} />
                      Download TXT
                    </button>
                  </div>
                </div>
              )}
            </section>

            <p className="rounded-lg border border-slate-200 bg-white p-4 text-xs leading-5 text-slate-500">
              Note: This prototype uses rule-based keyword checks.
              Review and edit all results before sharing them with a client.
            </p>
          </section>
        )}

        <section className="mt-12 grid gap-5 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-4 inline-flex rounded-lg bg-green-50 p-3 text-green-600">
              <CheckCircle2 size={22} />
            </div>
            <h3 className="font-bold">Confirmed Details</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Identify requirements clearly mentioned by the client.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-4 inline-flex rounded-lg bg-amber-50 p-3 text-amber-600">
              <AlertCircle size={22} />
            </div>
            <h3 className="font-bold">Unclear Information</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Find vague statements that need further clarification.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-4 inline-flex rounded-lg bg-blue-50 p-3 text-blue-600">
              <CircleHelp size={22} />
            </div>
            <h3 className="font-bold">Missing Requirements</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Highlight important project details not yet provided.
            </p>
          </div>
        </section>

        <section className="mt-8 flex flex-wrap justify-center gap-8 py-6 text-sm text-slate-500">
          <span className="flex items-center gap-2">
            <ShieldCheck size={17} className="text-blue-600" />
            Human-reviewed results
          </span>
          <span className="flex items-center gap-2">
            <Zap size={17} className="text-blue-600" />
            Simple workflow
          </span>
          <span className="flex items-center gap-2">
            <FileText size={17} className="text-blue-600" />
            Editable project briefs
          </span>
        </section>

        <section
          id="how-it-works"
          className="mx-auto max-w-5xl px-6 py-16 scroll-mt-20"
        >
          <h2 className="mb-3 text-center text-3xl font-bold text-slate-900">
            How It Works
          </h2>

          <p className="mb-10 text-center text-slate-600">
            Turn unclear client requests into organized project briefs in three simple steps.
          </p>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-xl bg-white p-6 shadow-sm">
              <h3 className="mb-2 font-bold text-blue-600">01. Paste Request</h3>
              <p className="text-sm text-slate-600">
                Enter the client's project requirements.
              </p>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-sm">
              <h3 className="mb-2 font-bold text-blue-600">02. Analyze</h3>
              <p className="text-sm text-slate-600">
                Identify confirmed, unclear and missing details.
              </p>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-sm">
              <h3 className="mb-2 font-bold text-blue-600">03. Generate Brief</h3>
              <p className="text-sm text-slate-600">
                Create, edit and download your project brief.
              </p>
            </div>
          </div>
        </section>

      </main>

      <section
        id="about"
        className="mx-auto max-w-5xl px-6 py-16 scroll-mt-20"
      >
        <h2 className="mb-4 text-center text-3xl font-bold text-slate-900">
          About BriefReady
        </h2>

        <p className="mx-auto max-w-3xl text-center leading-7 text-slate-600">
          BriefReady helps freelancers and small teams turn unclear client
          requests into structured project briefs. It identifies confirmed,
          unclear and missing requirements, helping users ask the right
          questions before starting development.
        </p>

        <p className="mt-4 text-center text-slate-600">
          Our goal is simple: Clear requirements. Better projects.
        </p>
      </section>

<footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">        © 2026 BriefReady. Clear requirements. Better projects.
      </footer>
    </div>
  )
}

export default App
