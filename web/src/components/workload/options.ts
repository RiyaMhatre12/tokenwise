import type { QualityRequirement, TaskType } from '@tokenwise/shared';
import type { SelectOption } from '../ui/Field';

export const TASK_OPTIONS: (SelectOption & { value: TaskType })[] = [
  { value: 'chat', label: 'Chat' },
  { value: 'classification', label: 'Classification / Extraction' },
  { value: 'summarization', label: 'Summarization' },
  { value: 'code', label: 'Code generation' },
  { value: 'rag', label: 'RAG / Q&A' },
  { value: 'agentic', label: 'Agentic / Multi-step' },
];

export const QUALITY_OPTIONS: (SelectOption & { value: QualityRequirement })[] = [
  { value: 'frontier', label: 'Must stay frontier' },
  { value: 'good_enough', label: 'Good enough is fine' },
  { value: 'cheapest', label: 'Cheapest that works' },
];
