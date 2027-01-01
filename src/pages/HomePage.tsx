import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calculator,
  FileText,
  PiggyBank,
  Lock,
  ShieldCheck,
  FileCheck2,
  Layers,
  Users,
  CalendarDays,
  Clock,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Btn03 from '@/components/ui/Btn03';
import { SoftwareStack } from '@/components/SoftwareStack';
import { ConsultationBanner } from '@/components/ConsultationBanner';
import { FaqSection } from '@/components/FaqSection';
import { PageMeta } from '@/components/PageMeta';

const services = [
  {
    icon: <Calculator className="w-8 h-8 text-primary shrink-0" />,
    title: 'Bookkeeping & Data Entry',
    description:
      'Stay audit-ready, always. We manage your books with precision so you can focus on growth, not data entry.',
    href: '/services/bookkeeping-data-entry',
    linkText: 'Explore Bookkeeping Services',
  },
  {
    icon: <FileText className="w-8 h-8 text-primary shrink-0" />,
    title: 'Tax Planning & Preparation Support',
    description:
      'From planning to filing ready — we make taxes stress-free, compliant, and optimized for every client’s financial advantage.',
    href: '/services/tax-planning-preparation-support',
    linkText: 'Discover Tax Support Options',
  },
  {
    icon: <PiggyBank className="w-8 h-8 text-primary shrink-0" />,
    title: 'Accounting',
    description:
      'Transform raw data into strategic financial insights. Our accounting solutions bring clarity, control, and confidence to every number.',
    href: '/services/accounting',
    linkText: 'View our Accounting Solutions',
  },
];

const impactMetrics = [
  { value: '40%', label: 'Peak-Season Efficiency Gain', note: 'Mid-sized CPA firm' },
  { value: '60%', label: 'Faster Document Processing', note: 'Standardized workflows' },
  { value: '2×', label: 'Client Base Capacity', note: 'Within 18 months' },
  { value: '75%', label: 'Partner Revenue Growth', note: 'Zero extra headcount' },
];

const securityItems = [
  {
    icon: Lock,
    title: 'Strict NDAs & Confidentiality',
    description: 'Every engagement begins with signed NDAs and role-based access controls.',
  },
  {
    icon: ShieldCheck,
    title: 'Encrypted Cloud Workflows',
    description: 'We work directly inside your secure cloud platforms with zero local data storage.',
  },
  {
    icon: FileCheck2,
    title: 'U.S. GAAP & IRS Alignment',
    description: 'Structured checklists built around U.S. compliance standards and your review process.',
  },
  {
    icon: Layers,
    title: 'Multi-Layer Quality Review',
    description: 'Every work paper and report passes internal review before reaching your desk.',
  },
];

const onboardingSteps = [
  {
    step: '01',
    title: 'Discovery Call',
    description:
      'Review your client volume, software stack, and turnaround needs in a 20-minute consultation.',
  },
  {
    step: '02',
    title: 'Secure Workflow Integration',
    description:
      'Sign NDAs, align SOP checklists, and connect dedicated staff directly into your existing tools.',
  },
  {
    step: '03',
    title: 'Dedicated Ongoing Support',
    description:
      'Receive reliable, behind-the-scenes delivery with clear communication and predictable schedules.',
  },
];

const engagementModels = [
  {
    icon: Users,
    title: 'Dedicated Team Member',
    description: 'Full-time embedded accountants aligned to your firm’s SOPs and U.S. working hours.',
  },
  {
    icon: CalendarDays,
    title: 'Seasonal Tax Surge',
    description: 'Flexible tax preparation and work-paper support that scales during peak filing deadlines.',
  },
  {
    icon: Clock,
    title: 'Project & Catch-Up',
    description: 'Scoped historical reconciliations, cleanup, or custom reporting packages on fixed timelines.',
  },
];

const title = 'Prospeera';
const titleVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const letterVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: 'easeOut' as const },
  },
};

export default function HomePage() {
  return (
    <>
      <PageMeta
        title="Prospeera — Dedicated Back-Office Support for U.S. CPA Firms"
        description="Accurate, reliable, and cost-effective back-office accounting, bookkeeping, tax preparation support, payroll management, and financial reporting for U.S. CPA firms."
      />
      {/* Original Centered Hero */}
      <section className="w-full min-h-[calc(100vh-7rem)] flex flex-col items-center justify-center text-center px-4 relative py-16">
        <div className="max-w-4xl">
          <motion.h1
            variants={titleVariants}
            initial="hidden"
            animate="visible"
            className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tighter mb-6 text-foreground"
          >
            {title.split('').map((letter, index) => (
              <motion.span key={index} variants={letterVariants} className="inline-block">
                {letter}
              </motion.span>
            ))}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.65, ease: 'easeOut' as const }}
            className="text-xl md:text-2xl font-medium text-foreground/85 mb-4"
          >
            Handling Your Finances While You Grow
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.8, ease: 'easeOut' as const }}
            className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Accurate, reliable, and cost-effective back-office accounting, bookkeeping, tax support, and payroll services for U.S. CPA firms.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.9, ease: 'easeOut' as const }}
          >
            <Button asChild size="lg" className="rounded-full px-8">
              <Link to="/contact">
                Get Your Free Consultation <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.05 }}
            className="mt-6 text-sm text-muted-foreground"
          >
            NDA-Protected · U.S. GAAP Aligned · Seamless Cloud Integration
          </motion.p>
        </div>
      </section>

      {/* Impact Metrics Row */}
      <section className="w-full py-10 lg:py-14">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {impactMetrics.map((metric) => (
              <Card key={metric.label} className="bg-background/90 shadow-lg text-center p-6">
                <p className="font-display text-3xl sm:text-4xl font-bold text-primary tabular-nums">
                  {metric.value}
                </p>
                <p className="mt-2 text-sm font-semibold text-foreground">{metric.label}</p>
                <p className="mt-1 text-xs text-muted-foreground">{metric.note}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Original Core Support Areas */}
      <section id="services" className="w-full py-14 lg:py-20 bg-transparent">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Our Core Support Areas
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <Card
                key={index}
                className="bg-background/90 shadow-xl hover:shadow-2xl transition-shadow duration-300 flex flex-col p-6"
              >
                <CardHeader className="flex flex-row items-center gap-4">
                  {service.icon}
                  <CardTitle className="text-xl font-semibold leading-snug">
                    {service.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-muted-foreground leading-relaxed">{service.description}</p>
                </CardContent>
                <CardFooter>
                  <Button asChild variant="link" className="p-0">
                    <Link to={service.href}>
                      {service.linkText} <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
          <div className="text-center mt-12">
            <Btn03 asChild>
              <Link to="/services">Explore all services</Link>
            </Btn03>
          </div>
        </div>
      </section>

      {/* Security & Compliance */}
      <section className="w-full py-14 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">
              Security & Compliance First
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg">
              Purpose-built controls designed around the confidentiality standards U.S. CPA firms expect.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {securityItems.map(({ icon: Icon, title: itemTitle, description }) => (
              <Card key={itemTitle} className="bg-background/90 shadow-xl p-6 flex flex-col">
                <Icon className="h-7 w-7 text-primary mb-4" />
                <h3 className="text-lg font-semibold mb-2">{itemTitle}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works & Engagement Models */}
      <section className="w-full py-14 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">How We Work</h2>
            <p className="text-muted-foreground text-base sm:text-lg">
              A straightforward three-step onboarding flow with flexible capacity models.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {onboardingSteps.map((item) => (
              <Card key={item.step} className="bg-background/90 shadow-xl p-7">
                <span className="font-display text-3xl font-bold text-primary tabular-nums">
                  {item.step}
                </span>
                <h3 className="mt-3 text-xl font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {engagementModels.map(({ icon: Icon, title: modelTitle, description }) => (
              <Card key={modelTitle} className="bg-background/90 shadow-lg p-6">
                <div className="flex items-center gap-3 mb-3">
                  <Icon className="h-5 w-5 text-primary shrink-0" />
                  <h3 className="text-base font-semibold">{modelTitle}</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Upgraded Software Stack */}
      <section className="w-full py-14 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Proficient in Industry-Standard Software
          </h2>
          <SoftwareStack />
        </div>
      </section>

      <FaqSection />

      <ConsultationBanner />
    </>
  );
}
