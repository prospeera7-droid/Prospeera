import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ConsultationBannerProps {
  title?: string;
  description?: string;
}

export function ConsultationBanner({
  title = 'Ready to Scale Your Firm Without Adding Overhead?',
  description = 'Schedule a free 20-minute consultation to discuss your workflows, software stack, and capacity needs.',
}: ConsultationBannerProps) {
  return (
    <section className="w-full py-12 lg:py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl bg-[#145D99] text-white shadow-xl p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {title}
            </h2>
            <p className="mt-3 text-base text-white/85 leading-relaxed">
              {description}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <Button asChild size="lg" className="rounded-full px-6 whitespace-nowrap shrink-0">
              <a
                href="https://calendly.com/prospeera7"
                target="_blank"
                rel="noopener noreferrer"
              >
                <CalendarDays className="mr-2 h-4 w-4" />
                Book Free Consultation
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white px-6 whitespace-nowrap shrink-0"
            >
              <Link to="/contact">
                Contact Us
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
