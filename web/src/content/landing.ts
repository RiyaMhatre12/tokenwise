// Landing-page copy and ILLUSTRATIVE example figures.
// These numbers are made up to show what a report looks like. They are not derived from
// real provider prices and must always be labelled "illustrative" wherever they appear.

export interface ExampleRow {
  workload: string;
  detail: string;
  current: number;
  optimized: number;
}

export const EXAMPLE_ROWS: ExampleRow[] = [
  { workload: 'Support chatbot', detail: '40,000 chats a month', current: 6400, optimized: 3600 },
  { workload: 'Ticket classification', detail: '200,000 requests a month', current: 4200, optimized: 480 },
  { workload: 'Call summaries', detail: '30,000 requests a month', current: 1400, optimized: 920 },
];

export interface ExampleLever {
  key: string;
  label: string;
  savings: number;
}

// Sums to the same monthly saving as EXAMPLE_ROWS (7,000), before any committed-capacity assumption.
export const EXAMPLE_LEVERS: ExampleLever[] = [
  { key: 'downgrade', label: 'Model downgrade', savings: 3300 },
  { key: 'caching', label: 'Prompt caching', savings: 1600 },
  { key: 'batch', label: 'Batch pricing', savings: 1100 },
  { key: 'routing', label: 'Smart routing', savings: 1000 },
];

export function exampleTotals() {
  const current = EXAMPLE_ROWS.reduce((sum, r) => sum + r.current, 0);
  const optimized = EXAMPLE_ROWS.reduce((sum, r) => sum + r.optimized, 0);
  const saved = current - optimized;
  return { current, optimized, saved, percent: current === 0 ? 0 : (saved / current) * 100 };
}

export const STEPS = [
  {
    title: 'Describe your workload',
    body: 'Type it in plain English or fill in a form: provider, model, requests per month, and tokens per request.',
  },
  {
    title: 'Check what we read',
    body: 'Values pulled from your description appear in editable fields, guesses are marked, and nothing is calculated until you confirm.',
  },
  {
    title: 'See your savings',
    body: 'A fixed calculator compares cheaper models, prompt caching, batch pricing, and smart routing using official provider prices.',
  },
  {
    title: 'Save or share',
    body: 'Save the report by email and share a public link. The link shows your models and savings, never your email or company.',
  },
];

export const LEVERS = [
  {
    title: 'Switch to a cheaper model',
    body: 'Finds the lowest-priced model that still meets the quality bar you set for that task type.',
  },
  {
    title: 'Cache repeated prompt prefixes',
    body: "Uses each provider's real cache read and write prices, and respects minimum token sizes.",
  },
  {
    title: 'Batch what can wait',
    body: 'Only requests that can wait up to 24 hours get batch rates, and only where the provider offers them.',
  },
  {
    title: 'Route simple requests to a smaller model',
    body: 'You set the share of simple requests. The report states the split it assumed.',
  },
  {
    title: 'Committed capacity (assumption)',
    body: 'A flat 20% off eligible optimized spend. This is an assignment assumption, not an independently verified offer.',
  },
];

export const PROVIDERS = [
  'OpenAI',
  'Anthropic',
  'Google Gemini',
  'Mistral',
  'DeepSeek',
  'Groq',
  'Together AI',
];

export const FAQS = [
  {
    q: 'Is TokenWise free? Do I need an account?',
    a: 'It is free and there is no login. You only share an email address if you choose to save a report.',
  },
  {
    q: 'Does an AI model calculate my savings?',
    a: 'No. AI is used only to turn your plain-English description into form fields that you review. Every cost figure comes from a fixed, testable calculation.',
  },
  {
    q: 'Where do the prices come from?',
    a: "Each model's price comes from the provider's official pricing page, with a link and the date it was last verified. If we can't verify a price, we mark it and skip any savings that depend on it.",
  },
  {
    q: 'What if I am already spending efficiently?',
    a: "We will say so. If savings are small, the report explains why instead of inventing some, and you can ask for a price-drop alert.",
  },
  {
    q: 'What is the committed-capacity discount?',
    a: 'A flat 20% applied to eligible optimized spend. It is an assumption made for this project, not a verified commercial offer, and the report labels it that way.',
  },
];