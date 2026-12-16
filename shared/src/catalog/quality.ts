import type { CatalogModel, QualityByTask, QualityLevel, QualityRequirement, SizeClass, TaskType } from './types';

/**
 * Editorial quality levels by size class. These are NOT benchmark results.
 * They are a documented, adjustable assumption (see MODEL_TIERS.md):
 * - flagship models count as frontier for every task
 * - mid-tier models count as strong for every task
 * - small models count as basic, except classification / extraction where they count as strong
 */
export function qualityForSizeClass(sizeClass: SizeClass): QualityByTask {
  switch (sizeClass) {
    case 'flagship':
      return { chat: 3, classification: 3, summarization: 3, code: 3, rag: 3, agentic: 3 };
    case 'mid':
      return { chat: 2, classification: 2, summarization: 2, code: 2, rag: 2, agentic: 2 };
    case 'small':
      return { chat: 1, classification: 2, summarization: 1, code: 1, rag: 1, agentic: 1 };
  }
}

/** The minimum quality level a model needs to satisfy each requirement. */
export const REQUIRED_LEVEL: Record<QualityRequirement, QualityLevel> = {
  frontier: 3,
  good_enough: 2,
  cheapest: 1,
};

export function meetsQuality(model: CatalogModel, task: TaskType, requirement: QualityRequirement): boolean {
  return model.quality[task] >= REQUIRED_LEVEL[requirement];
}