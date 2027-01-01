import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ConsultationBanner } from '@/components/ConsultationBanner';
import { PageMeta } from '@/components/PageMeta';

interface ServiceDetailLayoutProps {
  indexLabel: string;
  title: string;
  subtitle: string;
  approach: string[];
  included: string[];
  impacts: { metric: string; label: string }[];
  whyItMatters: string;
}

export function ServiceDetailLayout({
  indexLabel,
  title,
  subtitle,
  approach,
  included,
  impacts,
  whyItMatters,
}: ServiceDetailLayoutProps) {
  return (
    <div className="relative min-h-screen">
      <PageMeta title={`${title} | Prospeera`} description={subtitle} />
      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="max-w-4xl mx-auto">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Services
          </Link>

          <div className="text-center mb-14">
            <p className="text-sm font-medium text-primary mb-2">{indexLabel} · Service</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">{title}</h1>
            <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground leading-relaxed">
              {subtitle}
            </p>
          </div>

          <Card className="bg-background/90 shadow-xl mb-10">
            <CardHeader>
              <CardTitle className="text-2xl font-semibold">Our Approach</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground space-y-4">
              {approach.map((paragraph, idx) => (
                <p key={idx} className="text-base sm:text-lg leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-background/90 shadow-xl mb-10">
            <CardHeader>
              <CardTitle className="text-2xl font-semibold">What’s Included</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                {included.map((item, index) => (
                  <li key={index} className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-green-600 mr-3 mt-1 flex-shrink-0" />
                    <span className="text-muted-foreground leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-8 mb-6">
            <Card className="bg-background/90 shadow-xl">
              <CardHeader>
                <CardTitle className="text-2xl font-semibold">Operational Impact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {impacts.map((impact, idx) => (
                  <div key={idx}>
                    <p className="font-semibold text-foreground">{impact.metric}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {impact.label}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card className="bg-background/90 shadow-xl">
              <CardHeader>
                <CardTitle className="text-2xl font-semibold">Why It Matters</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground leading-relaxed">
                <p>{whyItMatters}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <ConsultationBanner
        title={`Need dependable ${title.toLowerCase()}?`}
        description="Book a free 20-minute call to discuss workflows, turnaround timelines, and engagement options."
      />
    </div>
  );
}
