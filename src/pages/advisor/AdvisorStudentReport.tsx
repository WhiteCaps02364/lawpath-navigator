import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { ScoringResult, StudentData } from '@/types/intake';
import { ResultsView } from '@/components/results/ResultsView';
import { AdvisorNotes } from '@/components/advisor/AdvisorNotes';

export default function AdvisorStudentReport() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sd, setSd] = useState<StudentData | null>(null);
  const [r, setR] = useState<ScoringResult | null>(null);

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
      <AdvisorNotes />
    </div>
  );
}