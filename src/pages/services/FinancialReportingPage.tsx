import { ServiceDetailLayout } from '@/components/ServiceDetailLayout';

export default function FinancialReportingPage() {
  return (
    <ServiceDetailLayout
      indexLabel="05"
      title="Financial Reporting"
      subtitle="Turn accounting data into clear, structured, white-labeled reports that support confident executive and client decision-making."
      approach={[
        'Our financial reporting support simplifies complex data into clean statements and dashboards designed for fast review and clear presentation.',
        'Whether preparing internal management summaries or client-facing board packages, every deliverable aligns with your firm’s formatting and accuracy standards.',
      ]}
      included={[
        'Monthly, quarterly, and annual financial reporting support',
        'Comparative analysis against budgets or prior periods',
        'Profit & loss statements, balance sheets, and cash flow reports',
        'KPI dashboards and trend analysis',
        'Custom visualizations using Power BI, Excel, or Google Sheets',
        'Periodic financial summary snapshots',
        'White-labeled reports prepared for client presentations',
      ]}
      impacts={[
        {
          metric: 'Faster Report Turnaround',
          label: 'Eliminate repetitive spreadsheet formatting at month-end and quarter-end.',
        },
        {
          metric: 'Clear Performance Visibility',
          label: 'Highlight revenue trends, margins, and variances at a glance.',
        },
        {
          metric: 'White-Labeled Polish',
          label: 'Ready-to-present packages delivered under your firm’s brand standards.',
        },
      ]}
      whyItMatters="Effective reporting moves CPA firms beyond historical compliance into ongoing advisory. Well-structured insights deepen client conversations and reinforce your firm’s role as a trusted financial partner."
    />
  );
}
