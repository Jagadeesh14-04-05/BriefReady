
export type AnalysisItem = {
  text: string
  quote: string
  explanation: string
}

export type AnalysisResult = {
  confirmed: AnalysisItem[]
  unclear: AnalysisItem[]
  missing: AnalysisItem[]
  questions: string[]
}

const vagueTerms = [
  'modern',
  'simple',
  'quickly',
  'fast',
  'soon',
  'asap',
  'clean',
  'user-friendly',
  'flexible',
  'better',
  'professional',
  'scalable',
]

const deliverables = [
  'website',
  'landing page',
  'booking app',
  'mobile app',
  'online store',
  'e-commerce',
  'dashboard',
  'blog',
]

const features = [
  'product listings',
  'product pages',
  'online payment',
  'payment integration',
  'contact form',
  'login',
  'registration',
  'search',
  'filters',
  'order tracking',
  'analytics',
  'mobile-friendly',
  'mobile responsive',
]

const platforms = [
  'shopify',
  'woocommerce',
  'wordpress',
  'webflow',
  'react',
  'next.js',
  'angular',
  'vue',
]

function findQuote(text: string, phrase: string): string {
  const index = text.toLowerCase().indexOf(phrase.toLowerCase())
  return index === -1 ? '' : text.slice(index, index + phrase.length)
}

function addItem(
  items: AnalysisItem[],
  item: AnalysisItem
): void {
  if (!items.some((existing) =>
    existing.text.toLowerCase() === item.text.toLowerCase()
  )) {
    items.push(item)
  }
}

export function analyzeRequest(input: string): AnalysisResult {
  const text = input.trim()
  const lowerText = text.toLowerCase()

  const confirmed: AnalysisItem[] = []
  const unclear: AnalysisItem[] = []
  const missing: AnalysisItem[] = []
  const questions: string[] = []

  if (!text) {
    return { confirmed, unclear, missing, questions }
  }

  // Deliverables
  deliverables.forEach((item) => {
    const quote = findQuote(text, item)

    if (quote) {
      addItem(confirmed, {
        text: item,
        quote,
        explanation: 'This deliverable is explicitly mentioned.',
      })
    }
  })

  // Features
  features.forEach((item) => {
    const quote = findQuote(text, item)

    if (quote) {
      addItem(confirmed, {
        text: item,
        quote,
        explanation: 'This feature is explicitly mentioned.',
      })
    }
  })

  // Vague terms
  vagueTerms.forEach((term) => {
    const regex = new RegExp(
      `\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
      'i'
    )

    const match = text.match(regex)

    if (match) {
      addItem(unclear, {
        text: term,
        quote: match[0],
        explanation: 'This term needs a more specific definition.',
      })
    }
  })

  // Budget
  const budgetMention =
    /\b(budget|cost|price|afford|spend)\b/i.test(text)

  const budgetAmount = text.match(
    /(?:₹|rs\.?|inr|\$|usd)\s*[\d,]+(?:\.\d+)?|\b[\d,]+(?:\.\d+)?\s*(?:rupees|inr|dollars|usd)\b/i
  )

  if (!budgetMention) {
    addItem(missing, {
      text: 'budget',
      quote: '',
      explanation: 'The project budget was not mentioned.',
    })
    questions.push('What is the expected project budget?')
  } else if (!budgetAmount || /\bflexible\b/i.test(text)) {
    addItem(unclear, {
      text: 'budget amount',
      quote: findQuote(text, 'budget'),
      explanation: 'The budget amount or range needs confirmation.',
    })
    questions.push('Could you provide an approximate budget or budget range?')
  } else {
    addItem(confirmed, {
      text: 'budget amount',
      quote: budgetAmount[0],
      explanation: 'A budget amount is explicitly mentioned.',
    })
  }

  // Deadline: calendar dates and relative durations
  const deadlinePattern =
    /\b(?:within|in|after)\s+\d+\s+(?:days?|weeks?|months?)\b|\b(?:today|tomorrow|next week|next month|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december)\b|\b\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?\b/i

  const deadlineMatch = text.match(deadlinePattern)

  if (deadlineMatch) {
    addItem(confirmed, {
      text: 'deadline',
      quote: deadlineMatch[0],
      explanation: 'A project deadline or delivery timeframe is mentioned.',
    })
  } else {
    addItem(missing, {
      text: 'deadline',
      quote: '',
      explanation: 'A clear delivery deadline was not identified.',
    })
    questions.push('What is the exact project delivery date?')
  }

  // Content responsibility
  const contentMention =
    /\b(content|copy|text|images|photos|descriptions)\b/i.test(text)

  const responsibilityMatch = text.match(
    /\b(?:i|we|you|client|team)\s+will\s+provide\b|\bprovided\s+by\s+(?:the\s+)?client\b|\bclient\s+provides\b/i
  )

  if (responsibilityMatch) {
    addItem(confirmed, {
      text: 'content responsibility',
      quote: responsibilityMatch[0],
      explanation: 'The client or project team has stated who will provide content.',
    })
  }

  if (contentMention && !responsibilityMatch) {
    addItem(unclear, {
      text: 'content responsibility',
      quote: text.match(/\b(content|copy|text|images|photos|descriptions)\b/i)?.[0] ?? '',
      explanation: 'Content is mentioned, but responsibility needs clarification.',
    })
    questions.push('Who will provide the website content and images?')
  } else if (!contentMention) {
    addItem(missing, {
      text: 'content',
      quote: '',
      explanation: 'Content and image requirements were not identified.',
    })
    questions.push('Who will provide the website content and images?')
  }

  // Hosting
  const hostingMention =
    /\b(hosting|server|deployment|deploy|cloud)\b/i.test(text)

  if (!hostingMention) {
    addItem(missing, {
      text: 'hosting',
      quote: '',
      explanation: 'Hosting and deployment requirements were not identified.',
    })
    questions.push('Where should the project be hosted and deployed?')
  } else {
    addItem(unclear, {
      text: 'hosting details',
      quote: text.match(/\b(hosting|server|deployment|deploy|cloud)\b/i)?.[0] ?? '',
      explanation: 'Hosting is mentioned, but provider details need confirmation.',
    })
    questions.push('Which hosting provider or deployment environment should be used?')
  }

  // Platform
  const platformMatch = platforms.find((platform) =>
    lowerText.includes(platform)
  )

  if (platformMatch) {
    addItem(confirmed, {
      text: 'platform',
      quote: findQuote(text, platformMatch),
      explanation: 'A technology or platform is explicitly mentioned.',
    })
  } else {
    addItem(missing, {
      text: 'platform',
      quote: '',
      explanation: 'The preferred technology or platform was not identified.',
    })
    questions.push('Do you have a preferred platform or technology?')
  }

  // Existing domain
  if (/\b(domain|domain name)\b/i.test(text)) {
    addItem(confirmed, {
      text: 'domain',
      quote: text.match(/\bdomain(?: name)?\b/i)?.[0] ?? '',
      explanation: 'Domain information is mentioned in the request.',
    })
  }

  // Group vague terms into one question
  const vagueWords = unclear
    .filter((item) =>
      ![
        'budget amount',
        'content responsibility',
        'hosting details',
      ].includes(item.text)
    )
    .map((item) => `"${item.quote}"`)

  if (vagueWords.length > 0) {
    questions.unshift(
      `Could you explain what you mean by ${vagueWords.join(', ')}?`
    )
  }

  return {
    confirmed,
    unclear,
    missing,
    questions: [...new Set(questions)].slice(0, 10),
  }
}
