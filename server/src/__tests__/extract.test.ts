import { describe, expect, it } from 'vitest';
import { createBudget, extractWorkloads } from '../extract';

function fakeFetch(output: unknown): typeof fetch {
  const body = {
    status: 'completed',
    output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify(output) }] }],
  };
  return async () => new Response(JSON.stringify(body));
}

const row = {
  provider: null, modelId: 'gpt-6.2-sol', requests: { count: 100, per: 'day' },
  inputTokens: 2000, outputTokens: null, taskType: 'chat', quality: null,
  repeatedPrefixPct: null, deferrablePct: null, inferredFields: ['taskType'],
};

const run = (output: unknown, limit = 5) =>
  extractWorkloads('A support chatbot', { apiKey: 'test', budget: createBudget(limit), fetchFn: fakeFetch(output) });

describe('extractWorkloads', () => {
  it('leaves unstated values blank and marks inferred ones', async () => {
    const [first] = await run({ workloads: [row] });
    expect(first?.draft.provider).toBe('openai');
    expect(first?.draft.requestsPerMonth).toBe('3000');
    expect(first?.draft.outputTokens).toBe('');
    expect(first?.inferred).toEqual(['taskType', 'requestsPerMonth']);
  });

  it('rejects output that does not match the schema', async () => {
    await expect(run({ workloads: [{ ...row, modelId: 'made-up' }] })).rejects.toMatchObject({ status: 502 });
  });

  it('stops when the daily budget is used up', async () => {
    await expect(run({ workloads: [row] }, 0)).rejects.toMatchObject({ status: 503 });
  });
});