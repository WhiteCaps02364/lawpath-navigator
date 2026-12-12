import { Document, Page, View, Text, Image, Link, StyleSheet, Font } from '@react-pdf/renderer';
import { ReportModel, ComparisonRow, percentilePosition, stateCode, noOtherSchools, REPORT_DISCLAIMER, ABA_DATA_YEAR, JD_NEXT_URL, LSAT_URL, ABA_EMPLOYMENT_URL, PLACEMENT_INTRO } from '@/lib/reportModel';

// Wrap only at spaces, including nested text and table headers.
Font.registerHyphenationCallback(word => [word]);

const TEAL = '#026062';
const TINT = '#CCD9D9';
const TINT2 = '#99BABA';
const GOLD = '#C9A84C';
const INK = '#1F2937';
const MUTED = '#4B5563';

// PDF points are converted from the on-screen spacing: 12pt = 16px,
// 15pt = 20px, 10.5pt = 14px, and 4.5pt = 6px.
const s = StyleSheet.create({
  page: { paddingTop: 48, paddingBottom: 20, paddingHorizontal: 10, fontSize: 10, lineHeight: 1.35, color: INK, fontFamily: 'Helvetica' },
  header: { position: 'absolute', top: 0, left: 0, right: 0, height: 44, backgroundColor: TEAL, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10 },
  headerLogoBox: { width: 90, height: 30, justifyContent: 'center' },
  headerTitle: { width: 185, textAlign: 'center', color: '#fff', fontSize: 12, fontFamily: 'Helvetica-Bold' },
  headerRight: { flex: 1, textAlign: 'right', color: '#E5E7EB', fontSize: 10, lineHeight: 1.25 },
  footer: { position: 'absolute', top: 774, height: 18, left: 10, right: 10, borderTopWidth: 0.5, borderTopColor: TEAL, paddingTop: 4, flexDirection: 'row', justifyContent: 'space-between', color: MUTED, fontSize: 10, lineHeight: 1.2 },
  h2: { fontSize: 12, lineHeight: 1.25, fontFamily: 'Helvetica-Bold', color: TEAL, marginBottom: 8 },
  box: { borderWidth: 0.5, borderColor: TINT2, borderRadius: 3, padding: 12, marginBottom: 12 },
  row: { flexDirection: 'row' },
  label: { fontSize: 10, lineHeight: 1.25, color: MUTED, textTransform: 'uppercase', marginBottom: 3 },
  tableLabel: { fontSize: 10, lineHeight: 1.25, color: MUTED, textTransform: 'uppercase' },
  bold: { fontFamily: 'Helvetica-Bold' },
  link: { color: TEAL, textDecoration: 'underline' },
});

function SchoolRow({ r, preferred }: { r: ComparisonRow; preferred: string }) {
  return (
    <View wrap={false} style={[s.row, { borderBottomWidth: 0.5, borderBottomColor: TINT, paddingVertical: 1 }]}>
      <Text style={{ width: 142, fontFamily: 'Helvetica-Bold', paddingRight: 4 }}>{r.name}</Text>
      <View style={{ width: 104, paddingRight: 4 }}>
        <Text>{r.gpa.p25.toFixed(2)} / {r.gpa.p50.toFixed(2)} / {r.gpa.p75.toFixed(2)}</Text>
        <Text style={[s.bold, { color: GOLD }]}>You: {r.gpa.student != null ? r.gpa.student.toFixed(2) : 'Not provided'}</Text>
        {percentilePosition(r.gpa.student, r.gpa) && <Text style={{ color: MUTED }}>{percentilePosition(r.gpa.student, r.gpa)}</Text>}
      </View>
      <View style={{ width: 100, paddingRight: 4 }}>
        <Text>{r.lsat.p25} / {r.lsat.p50} / {r.lsat.p75}</Text>
        <Text style={[s.bold, { color: GOLD }]}>You: {r.lsat.student ?? 'Not taken'}</Text>
        {percentilePosition(r.lsat.student, r.lsat) && <Text style={{ color: MUTED }}>{percentilePosition(r.lsat.student, r.lsat)}</Text>}
      </View>
      <Text style={{ width: 76, paddingRight: 4 }}>
        {r.testPath === 'JD-Next accepted' ? <><Text style={[s.bold, { color: GOLD }]}>JD-NEXT</Text> / LSAT</> : 'LSAT'}
      </Text>
      <View style={{ width: 146, paddingRight: 4 }}>
        <Text>{r.practiceStates.length ? r.practiceStates.map((st, i) => <Text key={st.state}>{i > 0 && ', '}<Text style={st.matchesPreferred ? s.bold : {}}>{st.code}</Text> ({Math.round(st.share * 100)}%)</Text>) : 'Not available'}</Text>
        <Text style={{ color: MUTED }}>You: {preferred || 'No preference'}</Text>
      </View>
    </View>
  );
}

export function ReportPdf({ m, studentName, logoUrl }: { m: ReportModel; studentName: string; logoUrl?: string }) {
  const pref = m.preferredStates.map(stateCode).join(', ');
  return (
    <Document title={`Pre-Law Advising Report — ${studentName}`}>
      <Page size="LETTER" style={s.page}>
        <View fixed style={s.header}>
          <View style={s.headerLogoBox}>{logoUrl ? <Image src={logoUrl} style={{ maxWidth: 90, maxHeight: 30, objectFit: 'contain' }} /> : null}</View>
          <Text style={s.headerTitle}>Pre-Law Advising Report</Text>
          <View style={s.headerRight}><Text>{studentName}</Text><Text wrap={false}>Generated {m.generatedOn} · ABA 509 data {ABA_DATA_YEAR}</Text></View>
        </View>
        <Text fixed style={{ position: 'absolute', top: 773, left: 10, fontSize: 10, color: MUTED }}>Pre-Law Advising Intake Form by JD-Next | jdnext.org</Text>
        <Text fixed style={{ position: 'absolute', top: 773, right: 10, fontSize: 10, color: MUTED }} render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />

        {/* Four labeled profile groups; paired fields retain label-above-value layout. */}
        <View wrap={false} style={[s.box, { backgroundColor: '#F4F8F8' }]}>
          {[['Background', 'Plans'], ['Testing', 'Application status']].map((titles, row) => (
            <View key={row} style={[s.row, { gap: 16, marginTop: row ? 10.5 : 0 }]}>
              {titles.map(title => {
                const group = m.profileGroups.find(g => g.title === title)!;
                return <View key={title} style={{ flex: title === 'Background' ? 1.25 : 1 }}>
                  <Text style={[s.bold, { color: TEAL, marginBottom: 6 }]}>{title}</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                    {group.items.map((p, index) => (
                      <View key={p.label} style={{ width: title === 'Background' && index === 0 ? '100%' : '50%', paddingRight: 6, marginBottom: index < group.items.length - 2 ? 10.5 : 0 }}>
                        <Text style={s.label}>{p.label}</Text>
                        <Text style={{ fontSize: 12 }}>{p.value}</Text>
                      </View>
                    ))}
                  </View>
                </View>;
              })}
            </View>
          ))}
        </View>

        <View wrap={false} style={{ marginBottom: 12 }}>
          <View style={[s.row, { gap: 12 }]}>
            <Text style={[s.bold, { color: TEAL, fontSize: 12, flex: 1.4 }]}>Readiness Level: {m.readiness.level}</Text>
            <Text style={[s.bold, { color: TEAL, fontSize: 12, flex: 1 }]}>Strategy: {m.strategy.title}</Text>
          </View>
          <Text style={{ color: MUTED, marginTop: 4.5 }}>{m.readiness.why}</Text>
        </View>

        {/* Strengths / discuss */}
        <View wrap={false} style={[s.box, s.row, { gap: 15 }]}>
          <View style={{ flex: 1.1 }}>
            <Text style={s.h2}>Strengths on file</Text>
            {m.strengths.map((t, i) => <Text key={i}>• {t}</Text>)}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.h2}>Items to discuss</Text>
            {m.toDiscuss.map((t, i) => <Text key={i}>• {t}</Text>)}
          </View>
        </View>

        {/* Comparison and placement tables */}
        {/* Comparison table */}
        <View wrap={false} style={[s.box, { paddingVertical: 6, marginBottom: 0 }]}>
          <Text style={[s.h2, { marginBottom: 0 }]}>School Profile Comparison</Text>
          <View style={[s.row, { borderBottomWidth: 0.75, borderBottomColor: TEAL }]}>
            {[['School', 142], ['GPA\n25th / 50th / 75th', 104], ['LSAT\n25th / 50th / 75th', 100], ['Test path', 76], ['Where graduates practice', 146]].map(([h, w]) => (
              <Text key={h as string} style={[s.tableLabel, { width: w as number, paddingRight: 4 }]}>{h}</Text>
            ))}
          </View>
          {m.rows.map(r => <SchoolRow key={r.id} r={r} preferred={pref} />)}
          {m.schoolSummary.unmatched.map(u => <Text key={u} style={{ color: MUTED }}>{u} — no ABA 509 data on file yet.</Text>)}
          <Text>Testing resources: <Link src={JD_NEXT_URL} style={s.link}>Register for JD-Next</Link> · <Link src={LSAT_URL} style={s.link}>Register for the LSAT</Link></Text>
        </View>

        {m.placement && (
          <View wrap={false} style={s.box}>
            <Text style={s.h2}>{m.placement.title}</Text>
            <Text>{PLACEMENT_INTRO}</Text>
            <Link src={ABA_EMPLOYMENT_URL} style={[s.link, { marginTop: 6 }]}>View the full ABA employment outcomes data</Link>
            {m.placement.rows.length > 0 && (
              <View style={{ marginTop: 10.5 }}>
                <View style={[s.row, { borderBottomWidth: 0.75, borderBottomColor: TEAL, paddingBottom: 4 }]}>
                  {[['State', 60], ['School', 150], ['Graduates employed in state', 110], ['GPA median', 70], ['LSAT median', 75], ['Test', 75]].map(([h, w]) => (
                    <Text key={h as string} style={[s.tableLabel, { width: w as number }]}>{h}</Text>
                  ))}
                </View>
                {m.placement.rows.map(p => (
                  <View key={p.state + p.school} wrap={false} style={[s.row, { borderBottomWidth: 0.5, borderBottomColor: TINT, paddingVertical: 4.5 }]}>
                    <Text style={{ width: 60, paddingRight: 4 }}>{stateCode(p.state)}</Text>
                    <Text style={{ width: 150, paddingRight: 4 }}>{p.school}</Text>
                    <Text style={{ width: 110, paddingRight: 4 }}>{Math.round(p.share * 100)}% ({p.employedInState} of {p.employedTotal})</Text>
                    <Text style={{ width: 70, paddingRight: 4 }}>{p.gpaMedian != null ? p.gpaMedian.toFixed(2) : 'Not on file'}</Text>
                    <Text style={{ width: 75, paddingRight: 4 }}>{p.lsatMedian ?? 'Not on file'}</Text>
                    <Text style={{ width: 75 }}>
                      {p.testTag == null ? 'Not on file' : p.testTag === 'JD-Next Accepted' ? <><Text style={{ color: GOLD, fontFamily: 'Helvetica-Bold' }}>JD-NEXT</Text> / LSAT</> : 'LSAT'}
                    </Text>
                  </View>
                ))}
              </View>
            )}
            {m.placement.statesWithoutRows.map(st => <Text style={{ marginTop: 8 }} key={st}>{noOtherSchools(st)}</Text>)}
            <Text style={{ color: MUTED, marginTop: 8 }}>Share of employed graduates, ABA Employment Summary {m.placement.dataYear}. The ABA lists each school's three largest employment states.</Text>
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
        <View wrap={false} style={[s.row, { gap: 12, marginBottom: 12 }]}>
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

        {/* Timeline + Test Strategy */}
        <View wrap={false} style={[s.row, { gap: 12, marginBottom: 12 }]}>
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

        <Text wrap={false} style={{ color: MUTED }}>{REPORT_DISCLAIMER}</Text>
      </Page>
    </Document>
  );
}
