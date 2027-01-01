import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { insights } from '@/lib/insights';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { ConsultationBanner } from '@/components/ConsultationBanner';
import { PageMeta } from '@/components/PageMeta';

const insightHighlight: Record<number, string> = {
  1: '40% Efficiency Gain · 60% Faster Processing',
  2: '2× Client Base · +75% Revenue Growth',
  3: '150% Profitability Increase',
  4: '$20,000+ Annual Tax Savings',
  5: 'Mortgage-Ready & SEP IRA Setup',
};

export default function InsightsPage() {
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const selectedInsight =
    selectedId !== null ? insights.find((i) => i.id === selectedId) : null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="relative min-h-screen">
      <PageMeta
        title="Insights & Case Studies | Prospeera"
        description="Read real case studies showing how Prospeera helped CPA firms gain 40% peak-season efficiency and double their client base."
      />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="text-center mb-14">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Insights</h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
            Real stories of how structured back-office support helped practices save time and scale.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {insights.map((insight) => (
            <motion.div
              key={insight.id}
              layoutId={`insight-card-${insight.id}`}
              onClick={() => setSelectedId(insight.id)}
              className="cursor-pointer rounded-lg shadow-xl hover:shadow-2xl transition-shadow"
            >
              <Card className="h-full bg-background/90 flex flex-col justify-between">
                <div>
                  <CardHeader>
                    <CardTitle className="text-xl leading-snug">{insight.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">{insight.description}</p>
                  </CardContent>
                </div>
                {insightHighlight[insight.id] && (
                  <div className="px-6 pb-6 pt-2 text-xs font-semibold text-primary tabular-nums">
                    {insightHighlight[insight.id]}
                  </div>
                )}
              </Card>
            </motion.div>
          ))}
        </div>

        <AnimatePresence>
          {selectedInsight && (
            <motion.div
              className="fixed inset-0 bg-black/65 flex items-center justify-center z-50 p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedId(null)}
            >
              <motion.div
                layoutId={`insight-card-${selectedInsight.id}`}
                className="w-full max-w-3xl"
                onClick={(e) => e.stopPropagation()}
              >
                <Card className="max-h-[90vh] flex flex-col relative bg-background shadow-2xl">
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label="Close insight"
                    className="absolute top-4 right-4 p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                  <CardHeader className="pr-14">
                    <CardTitle className="text-2xl sm:text-3xl leading-tight">
                      {selectedInsight.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow overflow-y-auto">
                    <p className="text-lg text-muted-foreground mb-4 leading-relaxed">
                      {selectedInsight.description}
                    </p>
                    {insightHighlight[selectedInsight.id] && (
                      <p className="text-sm font-semibold text-primary mb-6 tabular-nums">
                        {insightHighlight[selectedInsight.id]}
                      </p>
                    )}
                    <div className="border-t pt-6">
                      <p className="whitespace-pre-line leading-relaxed text-foreground">
                        {selectedInsight.fullStory}
                      </p>
                    </div>
                    <div className="mt-8 pt-6 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <p className="text-sm text-muted-foreground">
                        Want similar efficiency for your firm?
                      </p>
                      <Button asChild className="rounded-full whitespace-nowrap shrink-0">
                        <Link to="/contact" onClick={() => setSelectedId(null)}>
                          Book Free Consultation
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ConsultationBanner />
    </div>
  );
}
