import { useState } from 'react';
import { MAX_DESCRIPTION_CHARS, type ExtractedRow } from '@tokenwise/shared';

export default function DescribeBox({ onRows }: { onRows: (rows: ExtractedRow[]) => void }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function extract() {
    setBusy(true);
    setMessage('');
    try {
      const res = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ description: text }),
      });
      const data = (await res.json()) as { rows?: ExtractedRow[]; error?: string };
      if (!res.ok || !data.rows) {
        setMessage(data.error ?? 'Extraction failed. Enter your workload manually.');
      } else if (data.rows.length === 0) {
        setMessage('No workload found. Add more detail or use the form below.');
      } else {
        onRows(data.rows);
        setMessage('Added below. Check every value and fill in the blanks.');
      }
    } catch {
      setMessage('Extraction is unavailable. Enter your workload manually.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8 rounded-3xl border border-mist bg-white p-5 sm:p-7">
      <label htmlFor="describe" className="font-display text-xl font-semibold">
        Describe it in your own words (optional)
      </label>
      <p id="describe-note" className="mt-1 text-sm text-ink-soft">
        This text is sent to OpenAI to fill in the form. Do not include personal or confidential information.
      </p>
      <textarea
        id="describe"
        aria-describedby="describe-note"
        rows={4}
        maxLength={MAX_DESCRIPTION_CHARS}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Our support chatbot uses GPT-6.2 Sol, about 2,000 requests a day."
        className="mt-3 block w-full rounded-xl border border-mist px-3.5 py-2.5"
      />
      <button
        type="button"
        onClick={extract}
        disabled={busy || text.trim().length < 10}
        className="mt-3 rounded-xl bg-ink px-5 py-3 font-semibold text-white disabled:opacity-50"
      >
        {busy ? 'Reading…' : 'Fill in the form'}
      </button>
      <p role="status" className="mt-3 text-sm font-semibold">
        {message}
      </p>
    </div>
  );
}