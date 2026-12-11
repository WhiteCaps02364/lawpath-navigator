import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';

// Advisor-only. Rendered by advisor pages outside ResultsView, so it never reaches
// the student's report, PDF or download.
export function AdvisorNotes() {
  const [notes, setNotes] = useState('');
  return (
    <div className="max-w-3xl mx-auto px-4 pb-16 print:hidden" data-html2canvas-ignore="true">
      <div className="border rounded-xl bg-white p-6">
        <h3 className="text-xl font-heading font-bold text-[#026062] mb-3">Advisor Notes</h3>
        <p className="text-xs text-muted-foreground mb-2">Private — never visible to the student.</p>
        <Textarea value={notes} onChange={e => setNotes(e.target.value)} rows={6} placeholder="Add private notes for this advising relationship…" />
      </div>
    </div>
  );
}
