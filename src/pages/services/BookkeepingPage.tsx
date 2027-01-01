import { ServiceDetailLayout } from '@/components/ServiceDetailLayout';

export default function BookkeepingPage() {
  return (
    <ServiceDetailLayout
      indexLabel="01"
      title="Bookkeeping & Data Entry"
      subtitle="Meticulous bookkeeping and data entry support that keeps your clients’ financial records accurate, reconciled, and audit-ready."
      approach={[
        'We handle day-to-day financial record-keeping—from transaction coding to bank reconciliations—so your partners can focus on high-value advisory services.',
        'By enforcing consistent review checklists and data accuracy standards, we provide a dependable foundation for all downstream accounting, tax preparation, and reporting.',
      ]}
      included={[
        'Transaction recording and categorization',
        'Bank and credit card reconciliations',
        'Accounts payable and receivable management',
        'Chart of accounts maintenance',
        'Expense and income tracking',
        'Data entry for financial statements',
        'Journal entry processing',
      ]}
      impacts={[
        {
          metric: 'Accurate, Compliant Books',
          label: 'Consistent categorization and reconciliations ready for partner review or audit.',
        },
        {
          metric: 'Reclaimed Internal Capacity',
          label: 'Remove manual data entry overhead from your senior accountants and managers.',
        },
        {
          metric: 'Reliable Reporting Foundation',
          label: 'Clean monthly ledgers that feed directly into tax returns and KPI dashboards.',
        },
      ]}
      whyItMatters="Accurate bookkeeping is the backbone of financial integrity. With structured support behind the scenes, your team can trust every balance, shorten month-end closes, and strengthen client relationships."
    />
  );
}
