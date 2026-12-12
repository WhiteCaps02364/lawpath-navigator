import { ScoringResult, StudentData } from '@/types/intake';
import { useEffect, useMemo, useState } from 'react';
import jdnLogoAsset from '@/assets/jdnext-logo.png.asset.json';
import { ShareWithAdvisor } from '@/components/results/ShareWithAdvisor';
import { supabase } from '@/integrations/supabase/client';
import {
  buildReportModel, ComparisonRow, percentilePosition, stateCode, noOtherSchools,
  REPORT_DISCLAIMER, ABA_DATA_YEAR, JD_NEXT_URL, LSAT_URL, ABA_EMPLOYMENT_URL, PLACEMENT_INTRO,
} from '@/lib/reportModel';

const jdnLogo = jdnLogoAsset.url;
const TEAL = '#026062';
const GOLD = '#C9A84C';

interface ResultsViewProps {
  results: ScoringResult;
  studentData: StudentData;
  onStartOver: () => void;
}

const linkCls = 'underline font-medium text-[#026062] hover:text-[#013e40]';

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <section className={`border border-[#99BABA] rounded-lg bg-white p-5 break-inside-avoid [&_p]:leading-normal [&_li]:leading-normal [&_td]:leading-normal ${className}`}>{children}</section>;
}

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="text-lg font-heading font-bold mb-3" style={{ color: TEAL }}>{children}</h2>;
}

function Row({ r, preferred }: { r: ComparisonRow; preferred: string }) {
  return (
    <tr className="border-t border-[#CCD9D9] align-top break-inside-avoid">
      <td className="py-3 pr-3 font-semibold text-foreground">{r.name}</td>
      <td className="py-3 pr-3">
        <p>{r.gpa.p25.toFixed(2)} / {r.gpa.p50.toFixed(2)} / {r.gpa.p75.toFixed(2)}</p>
        <p className="font-bold" style={{ color: GOLD }}>You: {r.gpa.student != null ? r.gpa.student.toFixed(2) : 'Not provided'}</p>
        {percentilePosition(r.gpa.student, r.gpa) && <p className="text-[11px] text-[#4B5563]">{percentilePosition(r.gpa.student, r.gpa)}</p>}
      </td>
      <td className="py-3 pr-3">
        <p>{r.lsat.p25} / {r.lsat.p50} / {r.lsat.p75}</p>
        <p className="font-bold" style={{ color: GOLD }}>You: {r.lsat.student ?? 'Not taken'}</p>
        {percentilePosition(r.lsat.student, r.lsat) && <p className="text-[11px] text-[#4B5563]">{percentilePosition(r.lsat.student, r.lsat)}</p>}
      </td>
      <td className="py-3 pr-3 text-[11px]">
        {r.testPath === 'JD-Next accepted' ? <><span className="font-bold" style={{ color: GOLD }}>JD-NEXT</span> / LSAT</> : 'LSAT'}
      </td>
      <td className="py-3 pr-3 text-sm">
        <p>{r.practiceStates.length ? r.practiceStates.map((st, i) => <span key={st.state}>{i > 0 && ', '}{st.matchesPreferred ? <strong>{st.code}</strong> : st.code} ({Math.round(st.share * 100)}%)</span>) : 'Not available'}</p>
        <p className="text-[11px] text-[#4B5563]">You: {preferred || 'No preference'}</p>
      </td>
    </tr>
  );
}

export function ResultsView({ results, studentData, onStartOver }: ResultsViewProps) {
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const m = useMemo(() => buildReportModel(studentData, results), [studentData, results]);
  const preferred = m.preferredStates.map(stateCode).join(', ');

  // Advisor referral via ?advisor=...
  const advisorParam = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('advisor');
  }, []);
  const arrivedViaAdvisor = !!advisorParam;
  const [advisorMeta, setAdvisorMeta] = useState<{ firstName: string; institution: string } | null>(null);
  useEffect(() => {
    if (!advisorParam) return;
    (async () => {
      const { data } = await supabase.from('advisors').select('first_name, institution').eq('id', advisorParam).maybeSingle();
      if (data) setAdvisorMeta({ firstName: data.first_name, institution: data.institution });
    })();
  }, [advisorParam]);
  useEffect(() => {
    if (!advisorParam) return;
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      const uid = auth?.user?.id;
      if (!uid) return;
      const { data: sub } = await supabase
        .from('intake_submissions').select('id, advisor_id')
        .eq('user_id', uid).eq('completed', true)
        .order('updated_at', { ascending: false }).limit(1).maybeSingle();
      if (sub && !sub.advisor_id) {
        await supabase.from('intake_submissions').update({ advisor_id: advisorParam }).eq('id', sub.id);
      }
    })();
  }, [advisorParam]);

  const handleDownloadPdf = async () => {
    setGeneratingPdf(true);
    try {
      const [{ pdf }, { ReportPdf }] = await Promise.all([
        import('@react-pdf/renderer'),
        import('@/components/results/ReportPdf'),
      ]);
      const name = `${studentData.firstName} ${studentData.lastName}`;
      let logo: string | undefined = jdnLogo;
      try {
        const res = await fetch(jdnLogo);
        const blob = await res.blob();
        logo = await new Promise<string>(r => { const fr = new FileReader(); fr.onload = () => r(fr.result as string); fr.readAsDataURL(blob); });
      } catch { logo = undefined; }
      const blob = await pdf(<ReportPdf m={m} studentName={name} logoUrl={logo} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${studentData.firstName}_${studentData.lastName}_PreLaw_Report.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } finally {
      setGeneratingPdf(false);
    }
  };

  return (
    <div className="min-h-screen bg-background" style={{ hyphens: 'none', overflowWrap: 'normal', wordBreak: 'normal' }}>
      <header className="w-full" style={{ background: TEAL }}>
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <img src={jdnLogo} alt="JD-Next" style={{ height: 56, width: 'auto', flexShrink: 0 }} />
          <span style={{ color: '#E5E7EB', fontSize: 16 }}>Pre-Law Advising Intake Form</span>
        </div>
      </header>

      <div className="max-w-5xl mx-auto py-8 px-4 space-y-6 leading-normal">
        <div className="flex items-end justify-between flex-wrap gap-2">
          <h1 className="text-3xl font-heading font-bold" style={{ color: TEAL }}>Pre-Law Advising Report</h1>
          <div className="text-xs text-[#4B5563] text-right"><p>{studentData.firstName} {studentData.lastName}</p><p className="whitespace-nowrap">Generated {m.generatedOn} · ABA 509 data {ABA_DATA_YEAR}</p></div>
        </div>

        {/* Profile strip */}
        <section className="rounded-lg bg-[#F4F8F8] border border-[#CCD9D9] p-5 grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-4" style={{ borderTop: `3px solid ${GOLD}` }}>
          {m.profile.map(p => (
            <div key={p.label}>
              <p className="text-[10px] uppercase tracking-wide text-[#4B5563] mb-1.5">{p.label}</p>
              <p className="text-sm text-foreground">{p.value}</p>
            </div>
          ))}
        </section>

        {/* Summary tiles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <p className="text-[10px] uppercase tracking-wide text-[#4B5563] mb-1.5">Readiness Level</p>
            <p className="text-lg font-heading font-bold" style={{ color: TEAL }}>{m.readiness.level}</p>
            <div className="flex gap-1 my-2" aria-label={`Readiness ${m.readiness.segment} of 3`}>
              {[1, 2, 3].map(i => <div key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i <= m.readiness.segment ? TEAL : '#CCD9D9' }} />)}
            </div>
            <p className="text-sm text-[#4B5563]">{m.readiness.why}</p>
          </Card>
          <Card>
            <p className="text-[10px] uppercase tracking-wide text-[#4B5563] mb-1.5">Strategy</p>
            <p className="text-lg font-heading font-bold" style={{ color: TEAL }}>{m.strategy.title}</p>
            <p className="text-sm text-[#4B5563] mt-1">{m.strategy.body}</p>
          </Card>
          <Card>
            <p className="text-[10px] uppercase tracking-wide text-[#4B5563] mb-1.5">School List ({m.schoolSummary.total})</p>
            <dl className="mt-1 space-y-2 text-sm">
              <div className="flex justify-between"><dt>Below GPA 25th percentile</dt><dd className="font-bold" style={{ color: TEAL }}>{m.schoolSummary.belowGpa25}</dd></div>
              <div className="flex justify-between"><dt>Below LSAT 25th percentile</dt><dd className="font-bold" style={{ color: TEAL }}>{m.schoolSummary.belowLsat25 ?? 'No LSAT'}</dd></div>
              <div className="flex justify-between"><dt>JD-Next accepted</dt><dd className="font-bold" style={{ color: TEAL }}>{m.schoolSummary.jdNextAccepted}</dd></div>
            </dl>
          </Card>
        </div>

        {/* Strengths / discuss */}
        <Card className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <H2>Strengths on file</H2>
            <ul className="list-disc pl-5 space-y-2 text-sm">{m.strengths.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </div>
          <div>
            <H2>Items to discuss</H2>
            <ul className="list-disc pl-5 space-y-2 text-sm">{m.toDiscuss.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </div>
        </Card>

        {/* Timeline + Test Strategy */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <H2>Timeline</H2>
            <p className="font-semibold text-sm">{m.guidance.timeline.title}</p>
            <p className="text-sm text-[#4B5563] mt-1">{m.guidance.timeline.body}</p>
          </Card>
          <Card>
            <H2>Test Strategy</H2>
            <p className="text-sm text-[#4B5563]">{m.guidance.testStrategy.body}</p>
            {m.guidance.testStrategy.jdNextSchools.length > 0 && (
              <p className="text-sm mt-2"><span className="font-semibold">Schools accepting JD-Next:</span> {m.guidance.testStrategy.jdNextSchools.join(', ')}</p>
            )}
          </Card>
        </div>

        {/* Recommender Strategy */}
        <Card>
          <H2>Recommender Strategy</H2>
          <div className="space-y-4 text-sm text-[#4B5563]">{m.guidance.recommender.map((t, i) => <p key={i}>{t}</p>)}</div>
        </Card>

        {/* Single comparison table */}
        <Card>
          <H2>School Profile Comparison</H2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] table-fixed text-sm">
              <colgroup>
                {[0, 1, 2, 3, 4].map(i => <col key={i} style={{ width: '20%' }} />)}
              </colgroup>
              <thead>
                <tr className="text-left text-[10px] uppercase tracking-wide text-[#4B5563]">
                  <th className="pb-1.5 pr-3 font-medium">School</th>
                  <th className="pb-1.5 pr-3 font-medium">GPA<br />25th / 50th / 75th</th>
                  <th className="pb-1.5 pr-3 font-medium">LSAT<br />25th / 50th / 75th</th>
                  <th className="pb-1.5 pr-3 font-medium">Test path</th>
                  <th className="pb-1.5 pr-3 font-medium">Where graduates practice</th>
                </tr>
              </thead>
              <tbody>
                {m.rows.map(r => <Row key={r.id} r={r} preferred={preferred} />)}
                {m.schoolSummary.unmatched.map(u => (
                  <tr key={u} className="border-t border-[#CCD9D9]"><td colSpan={5} className="py-2 text-[#4B5563]">{u} — no ABA 509 data on file yet.</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm mt-2">Testing resources:{' '}
            <a href={JD_NEXT_URL} target="_blank" rel="noopener noreferrer" className={linkCls}>Register for JD-Next</a>{' · '}
            <a href={LSAT_URL} target="_blank" rel="noopener noreferrer" className={linkCls}>Register for the LSAT</a>
          </p>
        </Card>

        {/* Schools that place graduates in the preferred states */}
        {m.placement && (
          <Card>
            <H2>{m.placement.title}</H2>
            <p className="text-sm text-[#4B5563]">{PLACEMENT_INTRO}</p>
            <p className="text-sm mt-1"><a href={ABA_EMPLOYMENT_URL} target="_blank" rel="noopener noreferrer" className={linkCls}>View the full ABA employment outcomes data</a></p>
            {m.placement.rows.length > 0 && (
              <div className="overflow-x-auto mt-3">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-[10px] uppercase tracking-wide text-[#4B5563]">
                      <th className="pb-1.5 pr-3 font-medium">State</th>
                      <th className="pb-1.5 pr-3 font-medium">School</th>
                      <th className="pb-1.5 pr-3 font-medium">Graduates employed in state</th>
                      <th className="pb-1.5 pr-3 font-medium">GPA median</th>
                      <th className="pb-1.5 pr-3 font-medium">LSAT median</th>
                      <th className="pb-1.5 font-medium">Test</th>
                    </tr>
                  </thead>
                  <tbody>
                    {m.placement.rows.map(p => (
                      <tr key={p.state + p.school} className="border-t border-[#CCD9D9]">
                        <td className="py-2 pr-3">{p.state}</td>
                        <td className="py-2 pr-3">{p.school}</td>
                        <td className="py-2 pr-3">{Math.round(p.share * 100)}% ({p.employedInState} of {p.employedTotal})</td>
                        <td className="py-2 pr-3">{p.gpaMedian != null ? p.gpaMedian.toFixed(2) : 'Not on file'}</td>
                        <td className="py-2 pr-3">{p.lsatMedian ?? 'Not on file'}</td>
                        <td className="py-2 whitespace-nowrap">
                          {p.testTag == null ? 'Not on file' : p.testTag === 'JD-Next Accepted' ? <><span className="font-bold" style={{ color: GOLD }}>JD-NEXT</span> / LSAT</> : 'LSAT'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {m.placement.statesWithoutRows.map(st => <p className="text-sm mt-2" key={st}>{noOtherSchools(st)}</p>)}
            <p className="text-xs text-[#4B5563] mt-2">Share of employed graduates, ABA Employment Summary {m.placement.dataYear}. The ABA lists each school's three largest employment states.</p>
          </Card>
        )}

        {/* How to Strengthen (Needs Preparation only) */}
        {m.guidance.strengthen && (
          <Card>
            <H2>How to Strengthen Your Application Before You Apply</H2>
            <div className="space-y-4">
              {m.guidance.strengthen.map(b => (
                <div key={b.heading}>
                  <p className="font-semibold text-sm" style={{ color: TEAL }}>{b.heading}</p>
                  {b.paragraphs.map((t, i) => <p key={i} className="text-sm text-[#4B5563] mt-1">{t}</p>)}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* In your own words */}
        <Card>
          <H2>In Your Own Words</H2>
          <div className="space-y-4 text-sm">
            {m.ownWords.map(o => (
              <div key={o.label}>
                <p className="text-[10px] uppercase tracking-wide text-[#4B5563] mb-1.5">{o.label}</p>
                <p className="whitespace-pre-wrap text-foreground">{o.text}</p>
              </div>
            ))}
            <div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[10px] uppercase tracking-wide text-[#4B5563]">
                    <th className="pb-1.5 font-medium">Recommender</th>
                    <th className="pb-1.5 font-medium">Relationship</th>
                    <th className="pb-1.5 font-medium">Self-rated strength</th>
                  </tr>
                </thead>
                <tbody>
                  {m.recommenders.map((r, i) => (
                    <tr key={i} className="border-t border-[#CCD9D9]">
                      <td className="py-2">{r.name}</td><td className="py-2">{r.relationship}</td><td className="py-2">{r.strength}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm"><span className="font-semibold">Addendum:</span> {m.addendum.needed}{m.addendum.flags.length > 0 && <> · <span className="font-semibold">Flags:</span> {m.addendum.flags.join(', ')}</>}</p>
          </div>
        </Card>

        {/* Agenda + Action plan */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <Card className="md:col-span-2">
            <H2>Your Meeting Agenda</H2>
            <ol className="list-decimal pl-5 space-y-2 text-sm">{m.agenda.map((a, i) => <li key={i}>{a}</li>)}</ol>
          </Card>
          <Card className="md:col-span-3">
            <H2>Action Plan</H2>
            <div className="space-y-4">
              {m.actionPlan.map(g => (
                <div key={g.title}>
                  <p className="font-semibold text-sm" style={{ color: TEAL }}>{g.title}</p>
                  <ul className="mt-2 space-y-2">
                    {g.items.map((it, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <span aria-hidden className="mt-0.5 w-3.5 h-3.5 flex-shrink-0 border-2 rounded-sm" style={{ borderColor: TEAL }} />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <p className="text-xs text-[#4B5563] border-t pt-3" style={{ borderColor: GOLD }}>{REPORT_DISCLAIMER}</p>

        {/* On-screen only */}
        <div className="print:hidden space-y-6 pt-4">
          {arrivedViaAdvisor ? (
            <div className="border rounded-xl p-5 bg-[#CCD9D9]/40 text-center max-w-2xl mx-auto">
              <p className="text-sm text-foreground font-medium">
                Your report has been automatically shared with{' '}
                <strong>{advisorMeta?.firstName ?? 'your advisor'}</strong>
                {advisorMeta?.institution ? <> at <strong>{advisorMeta.institution}</strong></> : null}.
                They will be in touch to schedule your advising meeting.
              </p>
              <button onClick={handleDownloadPdf} className={`mt-3 text-sm ${linkCls}`}>Download PDF</button>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto">
              <ShareWithAdvisor studentInstitution={studentData.undergraduateInstitution} onDownloadPdf={handleDownloadPdf} />
            </div>
          )}
          {generatingPdf && <p className="text-xs text-[#4B5563] text-center">Generating PDF…</p>}

          <div className="border-2 border-dashed border-[#99BABA] rounded-xl p-6 text-center space-y-2 max-w-2xl mx-auto">
            <h3 className="text-lg font-heading text-foreground">Add a Résumé to Your JD-Next Advising Profile</h3>
            <p className="text-sm text-[#4B5563]">Your résumé helps your advisor understand your full background before you meet. It may also be used to connect you with employers and programs if you have opted in to outreach opportunities.</p>
            <p className="text-xs text-[#4B5563]">Optional — skipping does not affect your results</p>
          </div>

          <div className="text-center">
            <button onClick={onStartOver} className="text-sm text-[#4B5563] hover:text-foreground underline">Start over with a new profile</button>
          </div>
        </div>
      </div>

      <footer className="w-full mt-12 print:hidden" style={{ background: TEAL }}>
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between flex-wrap gap-3">
          <img src={jdnLogo} alt="JD-Next" style={{ height: 40 }} />
          <span style={{ color: '#E5E7EB', fontSize: 13 }}>Pre-Law Advising Intake Form — Powered by JD-Next</span>
          <span style={{ color: '#E5E7EB', fontSize: 13 }}>© JD-Next / Aspen Publishing</span>
        </div>
      </footer>
    </div>
  );
}
