import { ServiceDetailLayout } from '@/components/ServiceDetailLayout';

export default function AccountingPage() {
  return (
    <ServiceDetailLayout
      indexLabel="02"
      title="Accounting Services"
      subtitle="Comprehensive accounting support that transforms raw financial data into clear, GAAP-aligned statements and actionable insights."
      approach={[
        'We move beyond basic bookkeeping to support full-cycle accounting workflows—from monthly closes and variance analysis to complete financial statement packages.',
        'Our team works as an integrated extension of your firm, ensuring every ledger is accurate, compliant, and ready for partner review.',
      ]}
      included={[
        'Financial statement preparation (P&L, Balance Sheet, Cash Flow)',
        'General ledger maintenance and reconciliation',
        'Month-end and year-end closing support',
        'Fixed asset and depreciation management',
        'Budgeting and forecasting support',
        'Variance analysis and financial performance reviews',
        'Adherence to GAAP and other accounting standards',
      ]}
      impacts={[
        {
          metric: 'Decision-Ready Financials',
          label: 'Structured monthly packages prepared cleanly for partner and client review.',
        },
        {
          metric: 'Tighter Financial Control',
          label: 'Consistent closes and reconciliations across every client entity you manage.',
        },
        {
          metric: 'Elevated Advisory Capacity',
          label: 'Free senior staff to interpret numbers rather than assemble statements.',
        },
      ]}
      whyItMatters="Strong accounting turns numbers into clarity. When your firm receives reliable, review-ready financial packages on schedule, you can deliver higher-value strategic advice that supports client growth and retention."
    />
  );
}
