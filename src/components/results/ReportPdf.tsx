import { Document, Page, View, Text, Image, Link, StyleSheet } from '@react-pdf/renderer';
import { ReportModel, ComparisonRow, pct, GPA_SCALE, LSAT_SCALE, REPORT_DISCLAIMER, ABA_DATA_YEAR, JD_NEXT_URL, LSAT_URL, ABA_EMPLOYMENT_URL, PLACEMENT_INTRO, joinStates } from '@/lib/reportModel';

const TEAL = '#026062';
const TINT = '#CCD9D9';
const TINT2 = '#99BABA';
const GOLD = '#C9A84C';
const INK = '#1F2937';
const MUTED = '#4B5563';

// PDF points are converted from the on-screen spacing: 12pt = 16px,
// 15pt = 20px, 10.5pt = 14px, and 4.5pt = 6px.
const s = StyleSheet.create({
  page: { paddingTop: 48, paddingBottom: 20, paddingHorizontal: 10, fontSize: 10, lineHeight: 1.5, color: INK, fontFamily: 'Helvetica' },
  header: { position: 'absolute', top: 0, left: 0, right: 0, height: 44, backgroundColor: TEAL, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10 },
  headerLogoBox: { width: 90, height: 30, justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', color: '#fff', fontSize: 12, fontFamily: 'Helvetica-Bold' },
  headerRight: { width: 210, textAlign: 'right', color: '#E5E7EB', fontSize: 10, lineHeight: 1.25 },
  footer: { position: 'absolute', bottom: 0, left: 10, right: 10, borderTopWidth: 0.5, borderTopColor: TEAL, paddingTop: 4, flexDirection: 'row', justifyContent: 'space-between', color: MUTED, fontSize: 10, lineHeight: 1.2 },
  h2: { fontSize: 12, lineHeight: 1.25, fontFamily: 'Helvetica-Bold', color: TEAL, marginBottom: 8 },
  box: { borderWidth: 0.5, borderColor: TINT2, borderRadius: 3, padding: 12, marginBottom: 15 },
  row: { flexDirection: 'row' },
  label: { fontSize: 10, lineHeight: 1.25, color: MUTED, textTransform: 'uppercase', marginBottom: 3 },
  tableLabel: { fontSize: 10, lineHeight: 1.25, color: MUTED, textTransform: 'uppercase' },
  bold: { fontFamily: 'Helvetica-Bold' },
  link: { color: TEAL, textDecoration: 'underline' },
});

function Bar({ p25, p50, p75, student, scale }: { p25: number; p50: number; p75: number; student: number | null; scale: { min: number; max: number } }) {
  const W = 73.6;
  const x = (n: number) => (pct(n, scale) / 100) * W;
  return (
    <View style={{ width: W, height: 5, backgroundColor: '#F1F5F5', position: 'relative' }}>
      <View style={{ position: 'absolute', left: x(p25), width: x(p75) - x(p25), top: 1, height: 3, backgroundColor: TINT2 }} />
      <View style={{ position: 'absolute', left: x(p50) - 0.5, width: 1, top: 0, height: 5, backgroundColor: TEAL }} />
      {student != null && (
        <View style={{ position: 'absolute', left: x(student) - 2.5, top: 0, width: 5, height: 5, backgroundColor: GOLD, transform: 'rotate(45deg)' }} />
      )}
    </View>
  );
}

function SchoolRow({ r, preferred }: { r: ComparisonRow; preferred: string }) {
  return (
    <View wrap={false} style={[s.row, { borderBottomWidth: 0.5, borderBottomColor: TINT }]}>
      <Text style={{ width: 177.6, fontFamily: 'Helvetica-Bold', paddingRight: 4 }}>{r.name}</Text>
      <View style={{ width: 89.6 }}>
        <Bar {...r.gpa} scale={GPA_SCALE} />
        <Text>{r.gpa.p25.toFixed(2)} / {r.gpa.p50.toFixed(2)} / {r.gpa.p75.toFixed(2)}</Text>
        <Text style={{ color: MUTED }}>You: {r.gpa.student != null ? r.gpa.student.toFixed(2) : 'Not provided'}</Text>
      </View>
      <View style={{ width: 89.6 }}>
        <Bar {...r.lsat} scale={LSAT_SCALE} />
        <Text>{r.lsat.p25} / {r.lsat.p50} / {r.lsat.p75}</Text>
        <Text style={{ color: MUTED }}>You: {r.lsat.student ?? 'Not taken'}</Text>
      </View>
      <Text style={{ width: 61.6, paddingRight: 4 }}>
        {r.testPath === 'JD-Next accepted' ? <><Text style={{ color: GOLD, fontFamily: 'Helvetica-Bold' }}>JD-NEXT</Text> / LSAT / GRE</> : 'LSAT / GRE'}
      </Text>
      <Text style={{ width: 149.6, paddingRight: 4 }}>{r.practiceRegion}{r.overlapsPreferred ? ' (matches your states)' : ''}{'\n'}<Text style={{ color: MUTED }}>You: {preferred || 'No preference'}</Text></Text>
    </View>
  );
}

export function ReportPdf({ m, studentName, logoUrl }: { m: ReportModel; studentName: string; logoUrl?: string }) {
  const segColors = [1, 2, 3].map(i => (i <= m.readiness.segment ? TEAL : TINT));
  const pref = m.preferredStates.join(', ');
  return (
    <Document title={`Pre-Law Advising Report — ${studentName}`}>
      <Page size="LETTER" style={s.page}>
        <View fixed style={s.header}>
          <View style={s.headerLogoBox}>{logoUrl ? <Image src={logoUrl} style={{ maxWidth: 90, maxHeight: 30, objectFit: 'contain' }} /> : null}</View>
          <Text style={s.headerTitle}>Pre-Law Advising Report</Text>
          <Text style={s.headerRight}>{studentName}{'\n'}Generated {m.generatedOn} · ABA 509 data {ABA_DATA_YEAR}</Text>
        </View>
        <View fixed style={s.footer}>
          <Text>Pre-Law Advising Intake Form by JD-Next | jdnext.org</Text>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>

        {/* Profile strip */}
        <View wrap={false} style={[s.box, { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: '#F4F8F8' }]}>
          {m.profile.map((p, i) => (
            <View key={p.label} style={{ width: ['24%', '22%', '24%', '30%'][i % 4], paddingRight: 6 }}>
              <Text style={[s.label, { marginBottom: 0 }]}>{p.label}</Text>
              <Text>{p.value}</Text>
            </View>
          ))}
        </View>

        {/* Tiles */}
        <View wrap={false} style={[s.row, { gap: 12, marginBottom: 15 }]}>
          <View style={[s.box, { flex: 0.85, marginBottom: 0 }]}>
            <Text style={s.label}>Readiness Level</Text>
            <Text style={[s.bold, { fontSize: 11, color: TEAL }]}>{m.readiness.level}</Text>
            <View style={[s.row, { gap: 3, marginVertical: 3 }]}>
              {segColors.map((c, i) => <View key={i} style={{ flex: 1, height: 4, backgroundColor: c }} />)}
            </View>
            <Text style={{ color: MUTED }}>{m.readiness.why}</Text>
          </View>
          <View style={[s.box, { flex: 1.7, marginBottom: 0 }]}>
            <Text style={s.label}>Strategy</Text>
            <Text style={[s.bold, { fontSize: 11, color: TEAL, marginBottom: 3 }]}>{m.strategy.title}</Text>
            <Text style={{ color: MUTED }}>{m.strategy.body}</Text>
          </View>
          <View style={[s.box, { flex: 0.9, marginBottom: 0 }]}>
            <Text style={s.label}>School List ({m.schoolSummary.total})</Text>
            <Text>Below GPA 25th: <Text style={s.bold}>{m.schoolSummary.belowGpa25}</Text></Text>
            <Text>Below LSAT 25th: <Text style={s.bold}>{m.schoolSummary.belowLsat25 ?? 'No LSAT'}</Text></Text>
            <Text>JD-Next accepted: <Text style={s.bold}>{m.schoolSummary.jdNextAccepted}</Text></Text>
          </View>
        </View>

        {/* Strengths / discuss */}
        <View wrap={false} style={[s.box, s.row, { gap: 15 }]}>
          <View style={{ flex: 0.85 }}>
            <Text style={s.h2}>Strengths on file</Text>
            {m.strengths.map((t, i) => <Text key={i}>• {t}</Text>)}
          </View>
          <View style={{ flex: 1.15 }}>
            <Text style={s.h2}>Items to discuss</Text>
            {m.toDiscuss.map((t, i) => <Text key={i}>• {t}</Text>)}
          </View>
        </View>

        {/* Comparison and placement tables */}
        <View style={{ rowGap: 15, marginBottom: 15 }}>
        {/* Comparison table */}
        <View wrap={false} style={[s.box, { marginBottom: 0 }]}>
          <Text style={[s.h2, { marginBottom: 0 }]}>School Profile Comparison</Text>
          <View style={[s.row, { borderBottomWidth: 0.75, borderBottomColor: TEAL }]}>
            {[['School', 177.6], ['GPA 25/50/75', 89.6], ['LSAT 25/50/75', 89.6], ['Test path', 61.6], ['Where graduates practice', 149.6]].map(([h, w]) => (
              <Text key={h as string} style={[s.tableLabel, { width: w as number, paddingRight: 4 }]}>{h}</Text>
            ))}
          </View>
          {m.rows.map(r => <SchoolRow key={r.id} r={r} preferred={pref} />)}
          {m.schoolSummary.unmatched.map(u => <Text key={u} style={{ color: MUTED }}>{u} — no ABA 509 data on file yet.</Text>)}
          <Text style={{ color: MUTED }}>Legend: shaded band = 25th–75th percentile · line = median · gold diamond = you.</Text>
          <Text>Testing resources: <Link src={JD_NEXT_URL} style={s.link}>Register for JD-Next</Link> · <Link src={LSAT_URL} style={s.link}>Register for the LSAT</Link></Text>
        </View>

        {m.placement && (
          <View wrap={false} style={[s.box, { marginBottom: 0 }]}>
            <Text style={s.h2}>{m.placement.title}</Text>
            <Text>{PLACEMENT_INTRO}</Text>
            <Link src={ABA_EMPLOYMENT_URL} style={[s.link, { marginTop: 6 }]}>View the full ABA employment outcomes data</Link>
            {m.placement.rows.length === 0 ? (
              <Text style={{ marginTop: 10.5 }}>No schools outside your list report {joinStates(m.placement.states)} among their three largest employment states.</Text>
            ) : (
              <View style={{ marginTop: 10.5 }}>
                <View style={[s.row, { borderBottomWidth: 0.75, borderBottomColor: TEAL, paddingBottom: 4 }]}>
                  {[['State', 60], ['School', 150], ['Graduates employed in state', 110], ['GPA median', 70], ['LSAT median', 75], ['Test', 75]].map(([h, w]) => (
                    <Text key={h as string} style={[s.tableLabel, { width: w as number }]}>{h}</Text>
                  ))}
                </View>
                {m.placement.rows.map(p => (
                  <View key={p.state + p.school} wrap={false} style={[s.row, { borderBottomWidth: 0.5, borderBottomColor: TINT, paddingVertical: 4.5 }]}>
                    <Text style={{ width: 60, paddingRight: 4 }}>{p.state}</Text>
                    <Text style={{ width: 150, paddingRight: 4 }}>{p.school}</Text>
                    <Text style={{ width: 110, paddingRight: 4 }}>{Math.round(p.share * 100)}% ({p.employedInState} of {p.employedTotal})</Text>
                    <Text style={{ width: 70, paddingRight: 4 }}>{p.gpaMedian != null ? p.gpaMedian.toFixed(2) : 'Not on file'}</Text>
                    <Text style={{ width: 75, paddingRight: 4 }}>{p.lsatMedian ?? 'Not on file'}</Text>
                    <Text style={{ width: 75 }}>
                      {p.testTag == null ? 'Not on file' : p.testTag === 'JD-Next Accepted' ? <><Text style={{ color: GOLD, fontFamily: 'Helvetica-Bold' }}>JD-NEXT</Text> / LSAT / GRE</> : 'LSAT / GRE'}
                    </Text>
                  </View>
                ))}
              </View>
            )}
            {m.placement.rows.length > 0 && m.placement.statesWithoutRows.map(st => <Text style={{ marginTop: 8 }} key={st}>No other schools list {st} among their three largest employment states.</Text>)}
            <Text style={{ color: MUTED, marginTop: 8 }}>Share of employed graduates, ABA Employment Summary {m.placement.dataYear}. The ABA lists each school's three largest employment states.</Text>
          </View>
        )}
        </View>

        {/* Timeline + Test Strategy */}
        <View wrap={false} style={[s.row, { gap: 12, marginBottom: 15 }]}>
          <View style={[s.box, { flex: 1, marginBottom: 0 }]}>
            <Text style={s.h2}>Timeline</Text>
            <Text style={[s.bold, { marginBottom: 3 }]}>{m.guidance.timeline.title}</Text>
            <Text>{m.guidance.timeline.body}</Text>
          </View>
          <View style={[s.box, { flex: 1, marginBottom: 0 }]}>
            <Text style={s.h2}>Test Strategy</Text>
            <Text>{m.guidance.testStrategy.body}</Text>
            {m.guidance.testStrategy.jdNextSchools.length > 0 && (
              <Text style={{ marginTop: 8 }}><Text style={s.bold}>Schools accepting JD-Next: </Text>{m.guidance.testStrategy.jdNextSchools.join(', ')}</Text>
            )}
          </View>
        </View>

        {/* Recommender Strategy */}
        <View wrap={false} style={s.box}>
          <Text style={s.h2}>Recommender Strategy</Text>
          {m.guidance.recommender.map((t, i) => <Text key={i} style={{ marginBottom: 10.5 }}>{t}</Text>)}
        </View>

        {m.guidance.strengthen && (
          <View wrap={false} style={s.box}>
            <Text style={s.h2}>How to Strengthen Your Application Before You Apply</Text>
            {m.guidance.strengthen.map(b => (
              <View key={b.heading} style={{ marginBottom: 10.5 }}>
                <Text style={[s.bold, { color: TEAL, marginBottom: 3 }]}>{b.heading}</Text>
                {b.paragraphs.map((t, i) => <Text key={i} style={{ marginTop: 6 }}>{t}</Text>)}
              </View>
            ))}
          </View>
        )}

        {/* In your own words */}
        <View wrap={false} style={s.box}>
          <Text style={s.h2}>In Your Own Words</Text>
          {m.ownWords.map(o => (
            <View key={o.label} style={{ marginBottom: 10.5 }}>
              <Text style={s.label}>{o.label}</Text>
              <Text>{o.text}</Text>
            </View>
          ))}
          <Text style={s.label}>Recommenders</Text>
          {m.recommenders.map((r, i) => (
            <View key={i} wrap={false} style={[s.row, { borderBottomWidth: 0.5, borderBottomColor: TINT, paddingVertical: 4.5 }]}>
              <Text style={{ width: 20 }}>{i + 1}.</Text>
              <Text style={{ width: 140, paddingRight: 4 }}>{r.name}</Text>
              <Text style={{ width: 110, paddingRight: 4 }}>{r.relationship}</Text>
              <Text style={{ flex: 1 }}>Self-rated: {r.strength}</Text>
            </View>
          ))}
          <Text style={{ marginTop: 10.5 }}>Addendum: {m.addendum.needed}{m.addendum.flags.length ? ` · Flags: ${m.addendum.flags.join(', ')}` : ''}</Text>
        </View>

        {/* Agenda + Action plan */}
        <View wrap={false} style={[s.row, { gap: 12, marginBottom: 15 }]}>
          <View style={[s.box, { flex: 1, marginBottom: 0 }]}>
            <Text style={s.h2}>Your Meeting Agenda</Text>
            {m.agenda.map((a, i) => <Text key={i} style={{ marginBottom: 4 }}>{i + 1}. {a}</Text>)}
          </View>
          <View style={[s.box, { flex: 1.8, marginBottom: 0 }]}>
            <Text style={s.h2}>Action Plan</Text>
            {m.actionPlan.map(g => (
              <View key={g.title} style={{ marginBottom: 10.5 }}>
                <Text style={[s.bold, { color: TEAL, marginBottom: 3 }]}>{g.title}</Text>
                {g.items.map((it, i) => (
                  <View key={i} style={[s.row, { marginBottom: 3 }]}>
                    <View style={{ width: 8, height: 8, flexShrink: 0, borderWidth: 0.7, borderColor: TEAL, marginRight: 6, marginTop: 3 }} />
                    <Text style={{ flex: 1 }}>{it}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </View>

        <Text wrap={false} style={{ color: MUTED }}>{REPORT_DISCLAIMER}</Text>
      </Page>
    </Document>
  );
}
