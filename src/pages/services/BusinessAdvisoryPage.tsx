import { ServiceDetailLayout } from '@/components/ServiceDetailLayout';

export default function BusinessAdvisoryPage() {
  return (
    <ServiceDetailLayout
      indexLabel="06"
      title="Business Advisory Support"
      subtitle="Structured financial, operational, and digital advisory support tailored for small and mid-sized firms in India."
      approach={[
        'We support growing businesses across different stages—from entity setup and process structuring to performance improvement and operational planning.',
        'Alongside practical financial advisory, we offer digital service combinations including reporting dashboards and workflow automation to streamline day-to-day visibility.',
      ]}
      included={[
        'Business structure and operational advisory support',
        'Financial process and system setup guidance',
        'Compliance and regulatory coordination support (India-focused)',
        'Cash flow and working capital planning assistance',
        'Performance tracking and management reporting support',
        'Growth and expansion readiness analysis',
        'Digital service combinations (reporting tools, dashboards, process automation support)',
        'Ongoing advisory assistance for business owners and management teams',
      ]}
      impacts={[
        {
          metric: 'Clear Financial Control',
          label: 'Give founders structured visibility into cash flow, margins, and runway.',
        },
        {
          metric: 'Reduced Manual Effort',
          label: 'Replace ad-hoc spreadsheets with clean reporting tools and repeatable processes.',
        },
        {
          metric: 'Scalable Foundations',
          label: 'Prepare compliance and operational systems before entering new growth stages.',
        },
      ]}
      whyItMatters="Growing businesses need more than routine compliance—they need structured systems and timely guidance. Our advisory and digital support equips leadership teams to make confident, data-driven decisions as they scale."
    />
  );
}
