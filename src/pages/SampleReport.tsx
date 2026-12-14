import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ResultsView } from '@/components/results/ResultsView';
import { jordanRiveraDemo } from '@/data/jordanRiveraDemo';
import { calculateScores } from '@/lib/scoringEngine';

export default function SampleReport() {
  const navigate = useNavigate();
  const results = useMemo(() => calculateScores(jordanRiveraDemo), []);

  return (
    <ResultsView
      results={results}
      studentData={jordanRiveraDemo}
      onStartOver={() => navigate('/advisor-register')}
    />
  );
}
