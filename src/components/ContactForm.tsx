import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Send, CheckCircle2, CalendarDays, ArrowRight, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { z } from 'zod';
import { db, CALENDLY_URL, OperationType, handleFirestoreError } from '@/lib/firebase';

const ContactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: 'Name must be at least 2 characters.' })
    .max(120, { message: 'Name must be 120 characters or less.' }),
  email: z
    .string()
    .trim()
    .email({ message: 'Please enter a valid email address.' })
    .max(254, { message: 'Email must be 254 characters or less.' }),
  service: z.string().max(120).optional(),
  software: z.string().max(120).optional(),
  message: z
    .string()
    .trim()
    .min(10, { message: 'Message must be at least 10 characters.' })
    .max(3000, { message: 'Message must be 3000 characters or less.' }),
  website: z.string().optional(),
});

type ContactFormValues = z.infer<typeof ContactFormSchema>;

const selectClasses =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50';

interface ContactFormProps {
  onBookedClick?: () => void;
}

export function ContactForm({ onBookedClick }: ContactFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(ContactFormSchema),
    defaultValues: {
      name: '',
      email: '',
      service: '',
      software: '',
      message: '',
      website: '',
    },
  });

  async function onSubmit(values: ContactFormValues) {
    setIsSubmitting(true);
    const cleaned = {
      name: values.name.trim(),
      email: values.email.trim(),
      service: (values.service ?? '').trim().slice(0, 120),
      software: (values.software ?? '').trim().slice(0, 120),
      message: values.message.trim(),
    };

    try {
      const saveLead = async () => {
        try {
          await addDoc(collection(db, 'leads'), {
            name: cleaned.name,
            email: cleaned.email,
            service: cleaned.service,
            software: cleaned.software,
            message: cleaned.message,
            status: 'New',
            notes: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, 'leads');
        }
      };

      const sendEmail = async () => {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...cleaned,
            website: (values.website ?? '').trim(),
          }),
        });
        if (!response.ok) {
          throw new Error('Failed to send notification email.');
        }
      };

      const [dbResult, emailResult] = await Promise.allSettled([saveLead(), sendEmail()]);
      const savedToDb = dbResult.status === 'fulfilled';
      const sentEmail = emailResult.status === 'fulfilled';

      if (!savedToDb && !sentEmail) {
        throw new Error('Unable to save your message right now. Please try again or email info@prospeera.com.');
      }

      if (!savedToDb) {
        console.warn('[Prospeera] Email succeeded, but Firestore backup failed.');
      }

      const firstName = cleaned.name.split(/\s+/)[0] || cleaned.name;
      setSubmittedName(firstName);
      toast({
        title: 'Message Sent!',
        description: "Thank you for your message. We'll get back to you within 1 business day.",
      });
      form.reset();
    } catch (error) {
      console.error('Error submitting contact form:', error);
      toast({
        title: 'Uh oh! Something went wrong.',
        description:
          error instanceof Error
            ? error.message
            : 'There was a problem with your request. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (submittedName) {
    return (
      <div className="py-6 space-y-6 text-center">
        <div className="mx-auto w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
          <CheckCircle2 className="h-8 w-8 text-primary" />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-bold tracking-tight">
            Thank you, {submittedName}!
          </h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            Your message has been saved and sent to our team. We&apos;ll reply within 1 business day.
          </p>
        </div>

        <div className="rounded-xl border border-foreground/15 bg-foreground/5 p-6 space-y-4">
          <div className="flex items-center justify-center gap-2 text-foreground font-semibold">
            <CalendarDays className="h-5 w-5 text-primary" />
            <span>Want to skip the wait?</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Pick a 20-minute consultation slot directly on our calendar right now.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {onBookedClick ? (
              <Button size="lg" className="rounded-full" onClick={onBookedClick}>
                Pick a 20-Minute Slot <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button asChild size="lg" className="rounded-full">
                <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">
                  Pick a 20-Minute Slot <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="rounded-full"
              onClick={() => setSubmittedName(null)}
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Send Another Message
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div
          aria-hidden="true"
          className="absolute left-[-9999px] top-auto h-0 w-0 overflow-hidden opacity-0 pointer-events-none"
        >
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            {...form.register('website')}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                  <Input placeholder="John Doe" maxLength={120} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email Address</FormLabel>
                <FormControl>
                  <Input placeholder="you@example.com" maxLength={254} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="service"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Service Needed (Optional)</FormLabel>
                <FormControl>
                  <select className={selectClasses} {...field}>
                    <option value="">Select a service...</option>
                    <option value="Bookkeeping & Data Entry">Bookkeeping & Data Entry</option>
                    <option value="Accounting">Accounting</option>
                    <option value="Tax Planning & Preparation Support">Tax Planning & Preparation Support</option>
                    <option value="Payroll Management">Payroll Management</option>
                    <option value="Financial Reporting">Financial Reporting</option>
                    <option value="Business Advisory Support">Business Advisory Support</option>
                    <option value="Multiple / Dedicated Team">Multiple / Dedicated Team</option>
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="software"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Primary Software (Optional)</FormLabel>
                <FormControl>
                  <select className={selectClasses} {...field}>
                    <option value="">Select software...</option>
                    <option value="QuickBooks">QuickBooks</option>
                    <option value="Xero">Xero</option>
                    <option value="Zoho Books">Zoho Books</option>
                    <option value="Tally">Tally</option>
                    <option value="Other / Multiple">Other / Multiple</option>
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Your Message</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Tell us about your workload, timeline, or how we can help..."
                  className="min-h-[120px]"
                  maxLength={3000}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" size="lg" className="w-full font-medium" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="mr-2 h-4 w-4" />
              Send Message
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}
