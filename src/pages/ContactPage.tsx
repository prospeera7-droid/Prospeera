import { ContactForm } from '@/components/ContactForm';
import { CalendlyEmbed } from '@/components/CalendlyEmbed';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Mail, Phone, MapPin, MessageCircle, CalendarDays } from 'lucide-react';
import { motion } from 'framer-motion';
import { PageMeta } from '@/components/PageMeta';

export default function ContactPage() {
  const scrollToCalendar = () => {
    const el = document.getElementById('schedule-meeting');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
      <PageMeta
        title="Contact | Prospeera"
        description="Contact Prospeera at +91 7046292214 or info@prospeera.com to discuss outsourced CPA support. Schedule your free consultation today."
      />
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Get In Touch</h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          Have a question or want to get started? We&apos;d love to hear from you.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 max-w-7xl mx-auto">
        <motion.div
          className="lg:col-span-3"
          whileHover={{ y: -6 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          <Card className="h-full bg-background/90 shadow-xl transition-shadow duration-300">
            <CardHeader>
              <CardTitle className="text-2xl">Send a Message</CardTitle>
              <CardDescription>We&apos;ll get back to you within 1 business day.</CardDescription>
            </CardHeader>
            <CardContent>
              <ContactForm onBookedClick={scrollToCalendar} />
            </CardContent>
          </Card>
        </motion.div>

        <div className="lg:col-span-2 flex flex-col gap-8">
          <motion.div whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300 }}>
            <Card className="h-full bg-background/90 shadow-xl transition-shadow duration-300">
              <CardHeader>
                <CardTitle className="text-2xl">Contact Information</CardTitle>
                <CardDescription>Direct contact details.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-2">
                <div className="flex items-center gap-4">
                  <Mail className="h-6 w-6 text-primary shrink-0" />
                  <a href="mailto:info@prospeera.com" className="hover:underline">
                    info@prospeera.com
                  </a>
                </div>
                <div className="flex items-center gap-4">
                  <Phone className="h-6 w-6 text-primary shrink-0" />
                  <a href="tel:+917046292214" className="hover:underline tabular-nums">
                    +91 7046292214
                  </a>
                </div>
                <div className="flex items-center gap-4">
                  <MessageCircle className="h-6 w-6 text-primary shrink-0" />
                  <a
                    href="https://wa.me/917046292214"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    Chat on WhatsApp
                  </a>
                </div>
                <div className="flex items-start gap-4">
                  <MapPin className="h-6 w-6 text-primary mt-1 shrink-0" />
                  <div>
                    <p className="font-bold">Prospeera Ahmedabad</p>
                    <p className="text-muted-foreground">
                      I-202 ShreeDhar Sparsh, Ahmedabad, Gujarat, India-382418
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300 }}>
            <Card className="bg-background/90 shadow-xl transition-shadow duration-300">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <CalendarDays className="h-6 w-6 text-primary shrink-0" />
                  <CardTitle className="text-2xl">Book a 20-Min Call</CardTitle>
                </div>
                <CardDescription>
                  Prefer talking directly? Pick a free consultation time below without waiting for an email reply.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <button
                  type="button"
                  onClick={scrollToCalendar}
                  className="text-sm font-semibold text-primary hover:underline"
                >
                  Jump to live calendar ↓
                </button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>

      <section id="schedule-meeting" className="max-w-4xl mx-auto mt-12 scroll-mt-28">
        <Card className="bg-background/90 shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl md:text-3xl">Schedule a Free Consultation</CardTitle>
            <CardDescription>
              Choose a time that works best for your team—times adjust automatically to your timezone.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CalendlyEmbed />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
