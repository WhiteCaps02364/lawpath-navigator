import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import jdnLogoAsset from '@/assets/jdnext-logo.png.asset.json';
const jdnLogo = jdnLogoAsset.url;
import { ArrowRight, Users, BarChart3, Shield, ChevronDown, ListChecks, Compass } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export default function Index() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const advisorId = params.get('advisor');
  const { user, signOut } = useAuth();
  const [firstName, setFirstName] = useState<string>('');

  useEffect(() => {
    if (!user) { setFirstName(''); return; }
    supabase.from('profiles').select('first_name').eq('id', user.id).maybeSingle().then(({ data }) => {
      setFirstName(data?.first_name ?? '');
    });
  }, [user]);

  const handleStart = () => {
    if (user) navigate('/post-auth');
    else navigate(`/auth${advisorId ? `?advisor=${advisorId}` : ''}`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-[#026062] w-full px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <img src={jdnLogo} alt="JD-Next" className="h-[56px] w-auto" />
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-1 text-base text-gray-200 hover:text-white">
                {firstName || 'Account'} <ChevronDown className="w-4 h-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => navigate('/report')}>My Report</DropdownMenuItem>
                <DropdownMenuItem onClick={async () => { await signOut(); navigate('/'); }}>Sign Out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <span className="text-base text-gray-300">Pre-Law Advising Intake Form</span>
          )}
        </div>
      </div>

      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-gold/5" />
        <div className="relative max-w-4xl mx-auto px-4 pt-4 pb-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <h1 className="text-4xl md:text-6xl font-heading text-foreground leading-tight">
              Your Law School Plan,<br />
              <span className="text-secondary">Built Around You.</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Tell us where you're starting and when you plan to apply. Relying on ABA-reported data, this tool will help guide your decisions and planning for your application process.
            </p>

            <div className="flex flex-col items-center gap-2 pt-4">
              <StartButton onClick={handleStart} />
              <p className="text-sm text-muted-foreground">
                Free. Takes about 10 minutes. Provided by JD-Next for law school applicants and pre-law advisors.
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Who it's for */}
      <div className="max-w-3xl mx-auto px-4 text-center space-y-6">
        <div className="h-px bg-[#D0D5DD]" />
        <p className="text-base text-[#344054] leading-relaxed">
          Whether you're a current student, a recent graduate, or returning to the idea of law school after years in the workforce, this tool starts from your own profile and timeline.
        </p>
        <div className="h-px bg-[#D0D5DD]" />
      </div>

      <div className="max-w-5xl mx-auto px-4 pt-12 pb-16 md:pb-24 space-y-16">
        {/* How it works */}
        <section>
          <h2 className="text-2xl md:text-3xl font-heading text-foreground text-center mb-8">How It Works</h2>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: "Tell us where you're starting.", text: "Your GPA, any test scores, your experience, and the states where you'd like to practice." },
              { title: 'Choose your schools and timing.', text: 'Add up to five law schools and when you plan to apply.' },
              { title: 'Get your plan.', text: "A personalized report comparing your profile with each school's ABA-reported data, plus an action plan with next steps." },
            ].map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex-shrink-0 w-10 h-10 rounded-full bg-[#026062] text-white flex items-center justify-center font-heading text-lg">{i + 1}</span>
                <div>
                  <h3 className="font-heading text-lg text-foreground mb-1">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* What's in your report */}
        <section>
          <h2 className="text-2xl md:text-3xl font-heading text-foreground text-center mb-8">What's in Your Report</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: BarChart3, title: 'Your starting point', description: 'A snapshot of your academic profile, testing status, and where you stand against the timeline you have in mind.' },
              { icon: Shield, title: 'Your schools, in context', description: "See how your GPA and LSAT compare with each school's published ABA data, and where each school's graduates go on to work." },
              { icon: ListChecks, title: 'Your next steps', description: 'A timeline-based action plan covering testing, recommenders, your personal statement, and any addendum.' },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 + i * 0.1 }}
                className="border rounded-xl p-6 bg-card hover:shadow-md transition-shadow"
              >
                <feature.icon className="w-10 h-10 text-secondary mb-4" />
                <h3 className="font-heading text-lg text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Two paths */}
        <section className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { icon: Users, title: 'Working with a pre-law advisor?', text: "Send your report to your advisor before you meet. They'll see your profile, goals, and school list up front, so your meeting can start with strategy. Your advisor brings the judgment: how to strengthen your application, which schools fit your goals, and how to tell your story." },
              { icon: Compass, title: 'Applying on your own?', text: "You don't need an advisor to use this tool. Your report gives you a clear starting point, a timeline, and a checklist, including who to approach for recommendations if you've been out of school for a while. Download it as a PDF to share with a mentor or with an advisor later." },
            ].map((card) => (
              <div key={card.title} className="h-full border-l-4 border-brand-navy bg-callout rounded-r-xl p-6">
                <card.icon className="w-8 h-8 text-brand-navy mb-3" />
                <h3 className="font-heading text-xl text-brand-navy mb-2">{card.title}</h3>
                <p className="text-sm text-credibility leading-relaxed">{card.text}</p>
              </div>
            ))}
          </div>
          <p className="text-base text-[#344054] text-center font-medium">
            This tool supports advising. It does not replace it, and it does not predict admission outcomes.
          </p>
          <div className="flex justify-center">
            <StartButton onClick={handleStart} />
          </div>
          <p className="text-sm text-muted-foreground text-center max-w-2xl mx-auto">
            Your report is shared with a pre-law advisor only if you arrive through their link or choose to send it. Law school outreach is optional.
          </p>
        </section>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-heading text-foreground text-center mb-8">Frequently Asked Questions</h2>
          <dl className="divide-y border-y">
            {[
              { q: 'Do I need a pre-law advisor to use this?', a: 'No. The tool works on its own, and you can share your report with an advisor at any time.' },
              { q: "Does this tell me whether I'll get into law school?", a: 'No. It compares your profile with published ABA data and organizes your next steps. It does not predict admission decisions.' },
              { q: 'What do I need to get started?', a: "Your GPA, any test scores, and the schools and states you're considering. A résumé is optional." },
              { q: 'Is it free?', a: 'Yes.' },
            ].map((item) => (
              <div key={item.q} className="py-5">
                <dt className="font-semibold text-foreground text-base">{item.q}</dt>
                <dd className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {/* Teal band */}
      <div className="bg-primary text-primary-foreground py-16 md:py-20">
        <div className="max-w-3xl mx-auto px-4 text-center space-y-4">
          <h2 className="text-2xl md:text-3xl font-heading">Built for Every Path to Law School.</h2>
          <p className="text-base md:text-lg leading-relaxed opacity-90">
            Current student, recent graduate, or career changer: start with your own numbers, your own timeline, and your own goals.
          </p>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xs">JD</span>
            </div>
            <span className="text-sm text-muted-foreground">JD-Next</span>
          </div>
          <button
            onClick={() => navigate('/advisor-register')}
            className="text-sm text-[#026062] underline font-medium"
          >
            Are You a Pre-Law Advisor? See how this supports your students.
          </button>
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} JD-Next. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function StartButton({ onClick }: { onClick: () => void }) {
  return (
    <Button size="lg" onClick={onClick} className="gap-2 text-base px-8 bg-[#026062] text-white hover:bg-[#026062]/90">
      Create My Custom Advising Report <ArrowRight className="w-5 h-5" />
    </Button>
  );
}
