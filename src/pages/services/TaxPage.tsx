import { ServiceDetailLayout } from '@/components/ServiceDetailLayout';

export default function TaxPage() {
  return (
    <ServiceDetailLayout
      indexLabel="03"
      title="Tax Planning & Preparation Support"
      subtitle="Structured work papers and preparation support that help CPA firms navigate tax season accurately, efficiently, and on deadline."
      approach={[
        'Our team assists with gathering and organizing client tax documents, preparing work papers, reconciling data to financial statements, and supporting return finalization.',
        'By handling the operational workload behind tax preparation, we free your experts to focus on strategic tax planning, client reviews, and advisory.',
      ]}
      included={[
        'Tax work paper preparation for individuals and businesses',
        'Gathering and organizing client tax documents',
        'Data entry for tax returns (1040, 1120, 1065, etc.)',
        'Reconciliation of tax data to financial statements',
        'Support for estimated tax calculations',
        'Tax research and documentation support',
        'Coordination with your firm’s tax review process',
      ]}
      impacts={[
        {
          metric: 'Smoother Tax Seasons',
          label: 'Standardized preparation queues keep filing deadlines on track without burnout.',
        },
        {
          metric: 'Consistent Work Papers',
          label: 'Clean, thoroughly cross-referenced documentation streamlines partner sign-off.',
        },
        {
          metric: 'More Advisory Hours',
          label: 'Shift your internal CPAs from data input to high-value tax strategy.',
        },
      ]}
      whyItMatters="Tax season is the highest-pressure window for every CPA firm. Reliable preparation support protects team capacity, reduces turnaround delays, and helps you deliver accurate, timely returns that reinforce client trust."
    />
  );
}
