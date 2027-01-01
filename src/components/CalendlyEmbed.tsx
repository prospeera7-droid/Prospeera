import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CalendarDays, Clock, Globe, ExternalLink, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { CALENDLY_URL } from '@/lib/firebase';

const EMBED_URL = `${CALENDLY_URL}?hide_landing_page_details=1&hide_gdpr_banner=1`;

export function CalendlyEmbed() {
  const [showInline, setShowInline] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border bg-foreground/5 p-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-primary" />
              20-min free call
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-primary" />
              Auto timezone
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-primary" />
              Instant confirmation
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Opens our live Calendly booking page directly—no back-and-forth emails needed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button asChild size="default" className="rounded-full">
            <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">
              Book a Slot <ExternalLink className="ml-2 h-4 w-4" />
            </a>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => {
              setShowInline((prev) => !prev);
              setLoaded(false);
            }}
          >
            {showInline ? (
              <>
                Hide Preview <ChevronUp className="ml-1.5 h-4 w-4" />
              </>
            ) : (
              <>
                Preview Here <ChevronDown className="ml-1.5 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>

      {showInline && (
        <div className="relative w-full h-[380px] rounded-xl overflow-hidden border bg-background">
          {!loaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground bg-background z-10">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <p className="text-xs">Loading calendar...</p>
            </div>
          )}
          <iframe
            src={EMBED_URL}
            title="Schedule a Consultation with Prospeera"
            className="w-full h-full border-0"
            loading="lazy"
            onLoad={() => setLoaded(true)}
          />
        </div>
      )}
    </div>
  );
}
