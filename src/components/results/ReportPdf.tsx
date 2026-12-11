import { Document, Page, View, Text, Image, Link, StyleSheet } from '@react-pdf/renderer';
import { ReportModel, ComparisonRow, pct, GPA_SCALE, LSAT_SCALE, REPORT_DISCLAIMER, ABA_DATA_YEAR, JD_NEXT_URL, LSAT_URL, ABA_EMPLOYMENT_URL, PLACEMENT_INTRO, joinStates } from '@/lib/reportModel';

const TEAL = '#026062';
const TINT = '#CCD9D9';
const TINT2 = '#99BABA';
const GOLD = '#C9A84C';
const INK = '#1F2937';
const MUTED = '#4B5563';

const s = StyleSheet.create({
  page: { paddingTop: 52, paddingBottom: 40, paddingHorizontal: 32, fontSize: 7.5, color: INK, fontFamily: 'Helvetica' },
  header: { position: 'absolute', top: 0, left: 0, right: 0, height: 38, backgroundColor: TEAL, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 32 },
  headerLogoBox: { width: 90, height: 28, justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', color: '#fff', fontSize: 11, fontFamily: 'Helvetica-Bold' },
  headerRight: { width: 200, textAlign: 'right', color: '#E5E7EB', fontSize: 7 },
  footer: { position: 'absolute', bottom: 14, left: 32, right: 32, borderTopWidth: 0.5, borderTopColor: TEAL, paddingTop: 4, flexDirection: 'row', justifyContent: 'space-between', color: MUTED, fontSize: 6.5 },
  h2: { fontSize: 9.5, fontFamily: 'Helvetica-Bold', color: TEAL, marginBottom: 4 },
  box: { borderWidth: 0.5, borderColor: TINT2, borderRadius: 3, padding: 6, marginBottom: 7 },
  row: { flexDirection: 'row' },
  label: { fontSize: 6.2, color: MUTED, textTransform: 'uppercase' },
  bold: { fontFamily: 'Helvetica-Bold' },
  link: { color: TEAL, textDecoration: 'underline' },
});

function Bar({ p25, p50, p75, student, scale }: { p25: number; p50: number; p75: number; student: number | null; scale: { min: number; max: number } }) {
  const W = 70;
  const x = (n: number) => (pct(n, scale) / 100) * W;
  return (
    <View style={{ width: W, height: 8, backgroundColor: '#F1F5F5', position: 'relative', marginTop: 2 }}>
      <View style={{ position: 'absolute', left: x(p25), width: x(p75) - x(p25), top: 1, height: 6, backgroundColor: TINT2 }} />
      <View style={{ position: 'absolute', left: x(p50) - 0.5, width: 1, top: 0, height: 8, backgroundColor: TEAL }} />
      {student != null && (
        <View style={{ position: 'absolute', left: x(student) - 3, top: 1, width: 6, height: 6, backgroundColor: GOLD, transform: 'rotate(45deg)' }} />
      )}
    </View>
  );
}

function SchoolRow({ r, preferred }: { r: ComparisonRow; preferred: string }) {
  return (
    <View wrap={false} style={[s.row, { borderBottomWidth: 0.5, borderBottomColor: TINT, paddingVertical: 3 }]}>
      <Text style={{ width: 120, fontFamily: 'Helvetica-Bold', paddingRight: 4 }}>{r.name}</Text>
      <View style={{ width: 86 }}>
        <Bar {...r.gpa} scale={GPA_SCALE} />
        <Text style={{ fontSize: 6, color: MUTED }}>{r.gpa.p25.toFixed(2)} / {r.gpa.p50.toFixed(2)} / {r.gpa.p75.toFixed(2)}</Text>
      </View>
      <View style={{ width: 86 }}>
        <Bar {...r.lsat} scale={LSAT_SCALE} />
        <Text style={{ fontSize: 6, color: MUTED }}>{r.lsat.p25} / {r.lsat.p50} / {r.lsat.p75}</Text>
      </View>
      <Text style={{ width: 58 }}>{r.testPath}</Text>
      <Text style={{ width: 98 }}>{r.practiceRegion}{r.overlapsPreferred ? ' (matches your states)' : ''}{'\n'}<Text style={{ color: MUTED, fontSize: 6 }}>You: {preferred || 'No preference'}</Text></Text>
      <Text style={{ width: 40, textAlign: 'right' }}>{r.employment}%</Text>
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
          <View style={s.headerLogoBox}>{logoUrl ? <Image src={logoUrl} style={{ maxWidth: 90, maxHeight: 28, objectFit: 'contain' }} /> : null}</View>
          <Text style={s.headerTitle}>Pre-Law Advising Report</Text>
          <Text style={s.headerRight}>{studentName}{'\n'}Generated {m.generatedOn} · ABA 509 data {ABA_DATA_YEAR}</Text>
        </View>
        <View fixed style={s.footer}>
          <Text>Pre-Law Advising Intake Form by JD-Next | jdnext.org</Text>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>

        {/* Profile strip */}
        <View wrap={false} style={[s.box, { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: '#F4F8F8' }]}>
          {m.profile.map(p => (
            <View key={p.label} style={{ width: '25%', paddingRight: 4, marginBottom: 3 }}>
              <Text style={s.label}>{p.label}</Text>
              <Text>{p.value}</Text>
            </View>
          ))}
        </View>

        {/* Tiles */}
        <View wrap={false} style={[s.row, { gap: 6, marginBottom: 7 }]}>
          <View style={[s.box, { flex: 1, marginBottom: 0 }]}>
            <Text style={s.label}>Readiness Level</Text>
            <Text style={[s.bold, { fontSize: 9, color: TEAL }]}>{m.readiness.level}</Text>
            <View style={[s.row, { gap: 2, marginVertical: 3 }]}>
              {segColors.map((c, i) => <View key={i} style={{ flex: 1, height: 4, backgroundColor: c }} />)}
            </View>
            <Text style={{ color: MUTED }}>{m.readiness.why}</Text>
          </View>
          <View style={[s.box, { flex: 1.3, marginBottom: 0 }]}>
            <Text style={s.label}>Strategy</Text>
            <Text style={[s.bold, { fontSize: 9, color: TEAL }]}>{m.strategy.title}</Text>
            <Text style={{ color: MUTED, marginTop: 2 }}>{m.strategy.body}</Text>
          </View>
          <View style={[s.box, { flex: 1, marginBottom: 0 }]}>
            <Text style={s.label}>School List ({m.schoolSummary.total})</Text>
            <Text style={{ marginTop: 2 }}>Below GPA 25th: <Text style={s.bold}>{m.schoolSummary.belowGpa25}</Text></Text>
            <Text>Below LSAT 25th: <Text style={s.bold}>{m.schoolSummary.belowLsat25 ?? 'No LSAT'}</Text></Text>
            <Text>JD-Next accepted: <Text style={s.bold}>{m.schoolSummary.jdNextAccepted}</Text></Text>
          </View>
        </View>

        {/* Strengths / discuss */}
        <View wrap={false} style={[s.box, s.row, { gap: 10 }]}>
          <View style={{ flex: 1 }}>
            <Text style={s.h2}>Strengths on file</Text>
            {m.strengths.map((t, i) => <Text key={i} style={{ marginBottom: 1.5 }}>• {t}</Text>)}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.h2}>Items to discuss</Text>
            {m.toDiscuss.map((t, i) => <Text key={i} style={{ marginBottom: 1.5 }}>• {t}</Text>)}
          </View>
        </View>

        {/* Comparison table */}
        <View style={s.box}>
          <Text style={s.h2}>School Profile Comparison</Text>
          <View style={[s.row, { borderBottomWidth: 0.75, borderBottomColor: TEAL, paddingBottom: 2 }]}>
            {[['School', 120], ['GPA 25/50/75', 86], ['LSAT 25/50/75', 86], ['Test path', 58], ['Where graduates practice', 98], ['Employment', 40]].map(([h, w]) => (
              <Text key={h as string} style={[s.label, { width: w as number, textAlign: h === 'Employment' ? 'right' : 'left' }]}>{h}</Text>
            ))}
          </View>
          {m.rows.map(r => <SchoolRow key={r.id} r={r} preferred={pref} />)}
          {m.schoolSummary.unmatched.map(u => <Text key={u} style={{ color: MUTED, paddingVertical: 2 }}>{u} — no ABA 509 data on file yet.</Text>)}
          <Text style={{ fontSize: 6.5, color: MUTED, marginTop: 3 }}>Legend: shaded band = 25th–75th percentile · line = median · gold diamond = you.</Text>
          <Text style={{ fontSize: 7, marginTop: 3 }}>Testing resources: <Link src={JD_NEXT_URL} style={s.link}>Register for JD-Next</Link> · <Link src={LSAT_URL} style={s.link}>Register for the LSAT</Link></Text>
        </View>

        {m.placement && (
          <View wrap={false} style={s.box}>
            <Text style={s.h2}>Schools That Place Graduates in {joinStates(m.placement.states)}</Text>
            <Text>{PLACEMENT_INTRO}</Text>
            <Link src={ABA_EMPLOYMENT_URL} style={[s.link, { marginTop: 2 }]}>View the full ABA employment outcomes data</Link>
            {m.placement.rows.length === 0 ? (
              <Text style={{ marginTop: 3 }}>No schools outside your list report {joinStates(m.placement.states)} among their three largest employment states.</Text>
            ) : (
              <View style={{ marginTop: 3 }}>
                <View style={[s.row, { borderBottomWidth: 0.75, borderBottomColor: TEAL, paddingBottom: 2 }]}>
                  {[['State', 70], ['School', 170], ['Graduates employed in state', 110], ['GPA median', 55], ['LSAT median', 55], ['Test', 80]].map(([h, w]) => (
                    <Text key={h as string} style={[s.label, { width: w as number }]}>{h}</Text>
                  ))}
                </View>
                {m.placement.rows.map(p => (
                  <View key={p.state + p.school} style={[s.row, { borderBottomWidth: 0.5, borderBottomColor: TINT, paddingVertical: 1.5 }]}>
                    <Text style={{ width: 70 }}>{p.state}</Text>
                    <Text style={{ width: 170 }}>{p.school}</Text>
                    <Text style={{ width: 110 }}>{Math.round(p.share * 100)}% ({p.employedInState} of {p.employedTotal})</Text>
                    <Text style={{ width: 55 }}>{p.gpaMedian != null ? p.gpaMedian.toFixed(2) : 'Not on file'}</Text>
                    <Text style={{ width: 55 }}>{p.lsatMedian ?? 'Not on file'}</Text>
                    <Text style={{ width: 80 }}>{p.testTag ?? 'Not on file'}</Text>
                  </View>
                ))}
              </View>
            )}
            {m.placement.rows.length > 0 && m.placement.statesWithoutRows.map(st => <Text style={{ marginTop: 2 }} key={st}>No other schools list {st} among their three largest employment states.</Text>)}
            <Text style={{ fontSize: 6.3, color: MUTED, marginTop: 2 }}>Share of employed graduates, ABA Employment Summary {m.placement.dataYear}. The ABA lists each school's three largest employment states.</Text>
          </View>
        )}

        {/* Timeline + Test Strategy */}
        <View wrap={false} style={[s.row, { gap: 6 }]}>
          <View style={[s.box, { flex: 1 }]}>
            <Text style={s.h2}>Timeline</Text>
            <Text style={s.bold}>{m.guidance.timeline.title}</Text>
            <Text style={{ marginTop: 2 }}>{m.guidance.timeline.body}</Text>
          </View>
          <View style={[s.box, { flex: 1 }]}>
            <Text style={s.h2}>Test Strategy</Text>
            <Text>{m.guidance.testStrategy.body}</Text>
            {m.guidance.testStrategy.jdNextSchools.length > 0 && (
              <Text style={{ marginTop: 2 }}><Text style={s.bold}>Schools accepting JD-Next: </Text>{m.guidance.testStrategy.jdNextSchools.join(', ')}</Text>
            )}
          </View>
        </View>

        {/* Recommender Strategy */}
        <View wrap={false} style={s.box}>
          <Text style={s.h2}>Recommender Strategy</Text>
          {m.guidance.recommender.map((t, i) => <Text key={i} style={{ marginBottom: 2 }}>{t}</Text>)}
        </View>

        {m.guidance.strengthen && (
          <View wrap={false} style={s.box}>
            <Text style={s.h2}>How to Strengthen Your Application Before You Apply</Text>
            {m.guidance.strengthen.map(b => (
              <View key={b.heading} style={{ marginBottom: 3 }}>
                <Text style={[s.bold, { color: TEAL }]}>{b.heading}</Text>
                {b.paragraphs.map((t, i) => <Text key={i} style={{ marginTop: 1 }}>{t}</Text>)}
              </View>
            ))}
          </View>
        )}

        {/* In your own words */}
        <View wrap={false} style={s.box}>
          <Text style={s.h2}>In Your Own Words</Text>
          {m.ownWords.map(o => (
            <View key={o.label} style={{ marginBottom: 3 }}>
              <Text style={s.label}>{o.label}</Text>
              <Text>{o.text}</Text>
            </View>
          ))}
          <Text style={[s.label, { marginTop: 3 }]}>Recommenders</Text>
          {m.recommenders.map((r, i) => (
            <View key={i} style={[s.row, { borderBottomWidth: 0.5, borderBottomColor: TINT, paddingVertical: 1.5 }]}>
              <Text style={{ width: 20 }}>{i + 1}.</Text>
              <Text style={{ width: 140 }}>{r.name}</Text>
              <Text style={{ width: 110 }}>{r.relationship}</Text>
              <Text>Self-rated: {r.strength}</Text>
            </View>
          ))}
          <Text style={{ marginTop: 3 }}>Addendum: {m.addendum.needed}{m.addendum.flags.length ? ` · Flags: ${m.addendum.flags.join(', ')}` : ''}</Text>
        </View>

        {/* Agenda + Action plan */}
        <View wrap={false} style={[s.row, { gap: 6 }]}>
          <View style={[s.box, { flex: 1 }]}>
            <Text style={s.h2}>Your Meeting Agenda</Text>
            {m.agenda.map((a, i) => <Text key={i} style={{ marginBottom: 2 }}>{i + 1}. {a}</Text>)}
          </View>
          <View style={[s.box, { flex: 1.4 }]}>
            <Text style={s.h2}>Action Plan</Text>
            {m.actionPlan.map(g => (
              <View key={g.title} style={{ marginBottom: 3 }}>
                <Text style={[s.bold, { color: TEAL }]}>{g.title}</Text>
                {g.items.map((it, i) => (
                  <View key={i} style={[s.row, { marginBottom: 1 }]}>
                    <View style={{ width: 6, height: 6, flexShrink: 0, borderWidth: 0.7, borderColor: TEAL, marginRight: 3, marginTop: 1 }} />
                    <Text style={{ flex: 1 }}>{it}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </View>

        <Text wrap={false} style={{ fontSize: 6.3, color: MUTED, marginTop: 2 }}>{REPORT_DISCLAIMER}</Text>
      </Page>
    </Document>
  );
}
