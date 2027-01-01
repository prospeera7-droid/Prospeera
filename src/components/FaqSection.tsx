import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const faqs = [
  {
    question: 'How is our client data kept confidential and secure?',
    answer:
      'Every engagement starts with a signed non-disclosure agreement (NDA). Our team works directly inside your existing cloud accounting platforms and secure document portals using role-based access, so client files stay inside your environment.',
  },
  {
    question: 'Do we keep full ownership of software logins and client relationships?',
    answer:
      'Yes. Your firm retains complete ownership of all accounting platforms, client portals, and direct client communication. Prospeera operates quietly behind the scenes as your back-office team.',
  },
  {
    question: 'How do turnaround times and time-zone overlap work?',
    answer:
      'We align daily check-ins and handoffs with your U.S. business hours and agree on clear turnaround schedules for bookkeeping, reconciliations, payroll cycles, and tax work papers during onboarding.',
  },
  {
    question: 'Can we start with a small pilot before committing long-term?',
    answer:
      'Yes. Many CPA firms begin with a scoped set of client books or a single tax preparation queue to validate accuracy, formatting, and communication before scaling capacity.',
  },
  {
    question: 'Which accounting and reporting tools do you support?',
    answer:
      'Our team works daily in QuickBooks, Xero, Zoho Books, Tally, Excel, Google Sheets, and Power BI—and adapts smoothly to your firm’s existing work-paper checklists and review workflows.',
  },
  {
    question: 'How does pricing and seasonal scaling work?',
    answer:
      'You can engage us through a dedicated team member for steady monthly work, flexible capacity during peak tax season, or scoped project and catch-up support. We share a tailored quote after your discovery call.',
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="w-full py-14 lg:py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-3">
            Frequently Asked Questions
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            Clear answers to what CPA firm partners ask before getting started.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <Card key={faq.question} className="bg-background/90 shadow-lg overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left font-semibold text-base sm:text-lg text-foreground hover:text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={cn(
                      'h-5 w-5 text-primary shrink-0 transition-transform duration-200',
                      isOpen && 'rotate-180'
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-0 text-sm sm:text-base text-muted-foreground leading-relaxed border-t border-border/60">
                    <p className="pt-4">{faq.answer}</p>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
