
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
  deliverables?: AnalysisItem[]
  features?: AnalysisItem[]
  constraints?: AnalysisItem[]
  resources?: AnalysisItem[]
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
    'attractive',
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
  'view products',
'order online',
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
    'view the menu',
  'book tables online',
  'restaurant photos',  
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
const detectedDeliverables: AnalysisItem[] = []
const detectedFeatures: AnalysisItem[] = []
const detectedConstraints: AnalysisItem[] = []
const detectedResources: AnalysisItem[] = []
  if (!text) {
    return { confirmed, unclear, missing, questions }
  }

  // Deliverables
deliverables.forEach((item) => {
  const quote = findQuote(text, item)

  if (quote) {
    const detectedItem = {
      text: item,
      quote,
      explanation: 'This deliverable is explicitly mentioned.',
    }

    addItem(detectedDeliverables, detectedItem)
    addItem(confirmed, detectedItem)
  }
})
// Features
features.forEach((item) => {
  const quote = findQuote(text, item)

  if (quote) {
    const detectedItem = {
      text: item,
      quote,
      explanation: 'This feature is explicitly mentioned.',
    }

    addItem(detectedFeatures, detectedItem)
    addItem(confirmed, detectedItem)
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

      questions.push(
        `Could you explain what you mean by "${match[0]}" in this project?`
      )
    }
  })


  
  // Budget
  const budgetMention =
    /\b(budget|cost|price|afford|spend)\b/i.test(text)

  const budgetAmount = text.match(
    /₹\s*\d[\d,]*(?:\.\d+)?|(?:rs\.?|inr)\s*\d[\d,]*(?:\.\d+)?|\$\s*\d[\d,]*(?:\.\d+)?|\b\d[\d,]*(?:\.\d+)?\s*(?:rupees|inr|dollars|usd)\b/i
  )

  if (budgetMention && !budgetAmount) {
    addItem(unclear, {
      text: 'budget amount',
      quote: findQuote(text, 'budget'),
      explanation: 'The client mentions a budget but does not provide a clear amount.',
    })
    questions.push('What is the total budget for this project?')
  } else if (budgetAmount) {
    const budgetItem = {
      text: 'budget amount',
      quote: budgetAmount[0],
      explanation: 'A budget amount is explicitly mentioned.',
    }

    addItem(confirmed, budgetItem)
    addItem(detectedConstraints, budgetItem)
  }

  // Deadline: calendar dates and relative durations
  const deadlinePattern =
    /\b(?:within|in|after)\s+\d+\s+(?:days?|weeks?|months?)\b|\b(?:today|tomorrow|next week|next month|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december)\b|\b\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?\b/i

  const deadlineMatch = text.match(deadlinePattern)

  if (deadlineMatch) {
  const deadlineItem = {
    text: 'deadline',
    quote: deadlineMatch[0],
    explanation: 'A project deadline or delivery timeframe is mentioned.',
  }

  addItem(confirmed, deadlineItem)
  addItem(detectedConstraints, deadlineItem)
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

  
  // Content responsibility
  const imageResponsibilityMatch = text.match(
    /\b(?:i|we|client|team)\s+will\s+provide\s+(?:the\s+)?(?:product\s+)?(?:images|photos)\b|\bclient\s+provides\s+(?:the\s+)?(?:product\s+)?(?:images|photos)\b/i
  )

  const descriptionHelpMatch = text.match(
    /\b(?:need|want|require)\s+help\s+(?:with\s+)?(?:writing|creating)\s+(?:the\s+)?(?:product\s+)?descriptions\b/i
  )

  if (imageResponsibilityMatch) {
    const imageItem = {
      text: 'product images provided by client',
      quote: imageResponsibilityMatch[0],
      explanation: 'The client has confirmed that they will provide product images.',
    }

    addItem(confirmed, imageItem)
    addItem(detectedResources, imageItem)
  }

  if (descriptionHelpMatch) {
    const descriptionItem = {
      text: 'product description writing assistance',
      quote: descriptionHelpMatch[0],
      explanation: 'The client needs help preparing product descriptions.',
    }

    addItem(unclear, descriptionItem)
    questions.push('Who will write and approve the product descriptions?')
  }

  if (contentMention && !imageResponsibilityMatch && !descriptionHelpMatch) {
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
  const platformItem = {
    text: 'platform',
    quote: findQuote(text, platformMatch),
    explanation: 'A technology or platform is explicitly mentioned.',
  }

  addItem(confirmed, platformItem)
  addItem(detectedConstraints, platformItem)
  } else {
    addItem(missing, {
      text: 'platform',
      quote: '',
      explanation: 'The preferred technology or platform was not identified.',
    })
    questions.push('Do you have a preferred platform or technology?')
  }


  // Domain
  const domainOwnedMatch = text.match(
    /\b(?:i|we|client)\s+(?:already\s+)?(?:have|own)\s+(?:a\s+)?domain(?:\s+name)?\b/i
  )

  const domainNeededMatch = text.match(
    /\b(?:need|require|want)\s+(?:a\s+)?domain(?:\s+name)?\b/i
  )

  const domainUndecidedMatch = text.match(
    /\b(?:haven't|have not|not)\s+(?:yet\s+)?(?:decided|chosen|selected)\b[^.!?]*\bdomain(?:\s+name)?\b/i
  )

  if (domainOwnedMatch) {
    const domainItem = {
      text: 'domain already owned by client',
      quote: domainOwnedMatch[0],
      explanation: 'The client has confirmed that they will provide an existing domain.',
    }

    addItem(confirmed, domainItem)
    addItem(detectedResources, domainItem)

  } else if (domainUndecidedMatch) {
    addItem(unclear, {
      text: 'domain selection undecided',
      quote: domainUndecidedMatch[0],
      explanation: 'The client has not decided on a domain yet.',
    })

    questions.push('Do you want to register a new domain or use an existing domain?')

  } else if (domainNeededMatch) {
    addItem(unclear, {
      text: 'domain registration required',
      quote: domainNeededMatch[0],
      explanation: 'The client mentions needing a domain, but registration details are unclear.',
    })

    questions.push('Do you already own a domain, or should domain registration be included?')

  } else if (!/\bdomain\b/i.test(text)) {
    addItem(missing, {
      text: 'domain',
      quote: '',
      explanation: 'Domain availability has not been specified.',
    })

    questions.push('Do you already own a domain, or should domain registration be included?')
  }


  return {
  confirmed,
  unclear,
  missing,
  questions: [...new Set(questions)].slice(0, 10),
  deliverables: detectedDeliverables,
  features: detectedFeatures,
  constraints: detectedConstraints,
  resources: detectedResources,
}
}
