import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BarChart3, ClipboardCheck, Mail, ShieldCheck } from 'lucide-react';
import { AdvisorFooter } from '@/components/advisor/AdvisorFooter';
import { AuthCard } from '@/components/auth/AuthCard';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

export default function AdvisorRegister() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const registrationCardRef = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);

  // Manual verification fields
  const [mvName, setMvName] = useState('');
  const [mvInstitution, setMvInstitution] = useState('');
  const [mvTitle, setMvTitle] = useState('');
  const [mvNote, setMvNote] = useState('');
  const [mvSent, setMvSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!trimmed.endsWith('.edu')) {
      setError('not_edu');
      return;
    }
    setSent(true);
  };

  const proceedToStep2 = () => {
    navigate(`/advisor-register/details?email=${encodeURIComponent(email.trim().toLowerCase())}`);
  };

  const scrollToRegistration = () => {
    registrationCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const submitManual = () => {
    if (!mvName || !mvInstitution || !mvTitle) {
      toast({ title: 'Please complete required fields', variant: 'destructive' });
      return;
    }
    setMvSent(true);
  };

  const advisorIntro = (
    <section className="w-screen bg-white py-14 px-4 text-center">
      <h1 className="mx-auto max-w-6xl text-4xl font-heading leading-tight md:text-5xl xl:text-6xl">
        <span className="text-navy">Every Advisee's Profile and 509 Data,</span><br />
        <span style={{ color: 'hsl(44 54% 54%)' }}>Ready Before You Meet.</span>
      </h1>
      <p className="mx-auto mt-4 max-w-[720px] text-[16px] leading-7 text-gray-600">
        A free, standardized intake that organizes each student's academic profile, goals, and school list, and sets it beside ABA 509 data. You bring the guidance. The tool handles the setup.
      </p>
      <div className="mt-6 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={scrollToRegistration}
          className="h-11 rounded-md bg-navy px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-navy/90"
        >
          Create My Free Advisor Account.
        </button>
        <p className="text-[15px] font-medium text-[#344054]">Account setup takes about 2 minutes. Free for pre-law advisors and law school applicants.</p>
        <Link to="/sample-report" className="mt-1 text-sm font-medium text-[#026062] underline hover:text-[#013e40]">
          View a sample report.
        </Link>
      </div>
      <div className="h-[72px]" />
      <div className="mx-auto grid max-w-5xl grid-cols-1 items-stretch gap-6 md:grid-cols-3">
        {[
          {
            icon: ClipboardCheck,
            title: 'One Standard Format',
            description: 'Every advisee completes the same 10-minute intake before your meeting. The intake form organizes their academic profile, testing status, ideal timing, recommenders, school list, long-term practice goals, and their motivations to attend law school, in a consistent, standardized format.',
          },
          {
            icon: BarChart3,
            title: '509 Data at a Glance',
            description: "Each student's GPA and LSAT appear next to the published 25th, 50th, and 75th percentiles for the schools on their list, plus where each school's graduates work. It is a descriptive comparison, with no predictions.",
          },
          {
            icon: ShieldCheck,
            title: 'Your Dashboard',
            description: 'Search and sort all of your students in one place, and review each report before you meet.',
          },
        ].map((card) => (
          <div key={card.title} className="min-h-[280px] border rounded-xl p-8 bg-card hover:shadow-md transition-shadow text-left">
            <card.icon className="w-10 h-10 text-secondary mb-4" />
            <h2 className="text-lg font-bold text-[#026062]">{card.title}</h2>
            <p className="mt-3 text-[14px] leading-[1.7] text-muted-foreground">{card.description}</p>
          </div>
        ))}
      </div>
      <div className="mt-12 -mx-4 w-screen bg-[#F4F8F8] px-4 py-8">
        <p className="mx-auto max-w-4xl text-[16px] leading-7 text-[#344054]">
          Built to support your advising, not replace it. This tool does not predict admission outcomes. It organizes information and shows the published data, and the conversation about whether and when to apply stays with you and your student.
        </p>
      </div>
      <p className="mx-auto mt-8 max-w-3xl text-[16px] leading-7 text-[#344054]">
        One personal link for current students and alumni. Share it by email, on your website, or at info sessions. We give you copy-ready messages.
      </p>
    </section>
  );

  if (sent) {
    return (
      <>
        <AuthCard>
          <div className="text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-[#026062]/10 flex items-center justify-center">
              <Mail className="w-6 h-6 text-[#026062]" />
            </div>
            <h1 className="text-[24px] font-bold text-[#026062]">Check your inbox</h1>
            <p className="text-[14px] text-muted-foreground">
              We've sent a verification link to <span className="font-medium text-foreground">{email}</span>. Click the link to continue setting up your account.
            </p>
            <button
              type="button"
              onClick={() => toast({ title: 'Verification email resent' })}
              className="text-sm text-muted-foreground underline"
            >
              Resend Email
            </button>
            <div className="pt-4 border-t">
              <button
                type="button"
                onClick={proceedToStep2}
                className="text-sm text-muted-foreground underline"
              >
                [Demo: Skip verification]
              </button>
              <p className="text-sm text-muted-foreground mt-1">Prototype shortcut. Will be removed before launch.</p>
            </div>
          </div>
        </AuthCard>
        <AdvisorFooter />
      </>
    );
  }

  return (
    <>
    <AuthCard beforeCard={advisorIntro} cardClassName="mt-12 shadow-md" cardStyle={{ maxWidth: 520, padding: '48px 40px' }}>
      <div ref={registrationCardRef} />
      <h1 className="text-[24px] font-bold text-center text-[#026062]">Create Your Advisor Account.</h1>
      <p className="text-[14px] text-muted-foreground text-left mt-4">
        We verify every advisor so students know they are connecting with an advisor at their school.
      </p>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-left text-sm leading-6 text-muted-foreground">
        <li>Use your institutional .edu email.</li>
        <li>Add a link to your institution's bio or staff page to confirm your affiliation.</li>
        <li>Your dashboard and student data stay private to you.</li>
      </ul>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <Label htmlFor="email">Institutional Email Address (.edu required)</Label>
          <Input
            id="email"
            type="email"
            placeholder="yourname@university.edu"
            value={email}
            onChange={e => { setEmail(e.target.value); setError(null); }}
            className="mt-1.5"
          />
          {error === 'not_edu' && (
            <p className="text-sm text-destructive mt-1.5">
              Please use your institutional .edu email address. If your institution does not issue .edu addresses,{' '}
              <button type="button" onClick={() => setManualOpen(true)} className="underline font-medium">
                click here to request manual verification
              </button>.
            </p>
          )}
          {error && error !== 'not_edu' && <p className="text-sm text-destructive mt-1.5">{error}</p>}
        </div>
        <button
          type="submit"
          className="w-full h-11 rounded-2xl bg-[#026062] text-white font-medium hover:bg-[#026062]/90 transition-colors flex items-center justify-center gap-2"
        >
          Create My Free Account.
        </button>
      </form>

      <Dialog open={manualOpen} onOpenChange={(o) => { setManualOpen(o); if (!o) setMvSent(false); }}>
        <DialogContent>
          {!mvSent ? (
            <>
              <DialogHeader>
                <DialogTitle>Request Manual Verification</DialogTitle>
                <DialogDescription>
                  Provide a few details and the JD-Next team will verify your role.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3 py-2">
                <div>
                  <Label>Full Name</Label>
                  <Input value={mvName} onChange={e => setMvName(e.target.value)} className="mt-1" />
                </div>
                <div>
                  <Label>Institution</Label>
                  <Input value={mvInstitution} onChange={e => setMvInstitution(e.target.value)} className="mt-1" />
                </div>
                <div>
                  <Label>Title</Label>
                  <Input value={mvTitle} onChange={e => setMvTitle(e.target.value)} className="mt-1" />
                </div>
                <div>
                  <Label>Note (optional)</Label>
                  <Textarea value={mvNote} onChange={e => setMvNote(e.target.value)} className="mt-1" rows={3} />
                </div>
              </div>
              <DialogFooter>
                <button onClick={submitManual} className="w-full h-10 rounded-md bg-[#026062] text-white font-medium">
                  Submit Request
                </button>
              </DialogFooter>
            </>
          ) : (
            <div className="py-6 text-center space-y-2">
              <h3 className="text-lg font-bold text-[#026062]">Request submitted</h3>
              <p className="text-sm text-muted-foreground">
                Your verification request has been submitted. A member of the JD-Next team will be in touch within 2 business days.
              </p>
              <button onClick={() => setManualOpen(false)} className="mt-3 px-4 py-2 rounded-md bg-[#026062] text-white text-sm">Close</button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AuthCard>
    <AdvisorFooter />
    </>
  );
}