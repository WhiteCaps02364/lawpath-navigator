import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { ScoringResult, StudentData } from '@/types/intake';
import { ResultsView } from '@/components/results/ResultsView';
import { Textarea } from '@/components/ui/textarea';

export default function AdvisorStudentReport() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sd, setSd] = useState<StudentData | null>(null);
  const [r, setR] = useState<ScoringResult | null>(null);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!id) return;
    (async () => {
      const { data } = await supabase
        .from('intake_submissions')
        .select('student_data, results')
        .eq('id', id)
        .maybeSingle();
      if (data) {
        setSd(data.student_data as unknown as StudentData);
        setR(data.results as unknown as ScoringResult);
      }
    })();
  }, [id]);

  if (!sd || !r) return <div className="p-8 text-muted-foreground">Loading report…</div>;

  return (
    <div>
      <button onClick={() => navigate('/advisor-dashboard')} className="inline-flex items-center gap-1 text-sm text-[#026062] mb-4 print:hidden" data-html2canvas-ignore="true">
        <ArrowLeft className="w-4 h-4" /> Back to students
      </button>
      <ResultsView results={r} studentData={sd} onStartOver={() => navigate('/advisor-dashboard')} />
      <div className="max-w-3xl mx-auto px-4 pb-16 space-y-6">
        <div className="border rounded-xl bg-white p-6">
          <h3 className="text-xl font-heading font-bold text-[#026062] mb-3">Advisor Notes</h3>
          <p className="text-xs text-muted-foreground mb-2">Private — never visible to the student.</p>
          <Textarea value={notes} onChange={e => setNotes(e.target.value)} rows={6} placeholder="Add private notes for this advising relationship…" />
        </div>
      </div>
    </div>
  );
}