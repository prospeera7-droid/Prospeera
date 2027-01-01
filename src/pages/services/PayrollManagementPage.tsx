import { ServiceDetailLayout } from '@/components/ServiceDetailLayout';

export default function PayrollManagementPage() {
  return (
    <ServiceDetailLayout
      indexLabel="04"
      title="Payroll Management"
      subtitle="Dependable payroll support that helps CPA firms execute payroll cycles with precision, consistency, and regulatory compliance."
      approach={[
        'From processing recurring pay runs to managing withholdings, benefit deductions, filings, and year-end reporting, our team supports payroll workflows under your firm’s oversight.',
        'By running operational payroll tasks behind the scenes, we reduce administrative burden while safeguarding audit readiness and client trust.',
      ]}
      included={[
        'Payroll processing support (weekly, bi-weekly, and monthly cycles)',
        'Employee setup, updates, and payroll data management',
        'Payroll tax withholdings and benefit deduction support',
        'Direct deposit processing and pay slip generation',
        'Federal, state, and local payroll tax filing assistance',
        'Year-end payroll reporting support (W-2, 1099, etc.)',
        'Alignment with U.S. payroll regulations and compliance standards',
      ]}
      impacts={[
        {
          metric: 'Zero Missed Pay Runs',
          label: 'Predictable cycle execution across weekly, bi-weekly, and monthly schedules.',
        },
        {
          metric: 'Lower Compliance Risk',
          label: 'Structured checklists aligned with federal, state, and local filing rules.',
        },
        {
          metric: 'Stronger Client Retention',
          label: 'Accurate, on-time payroll builds lasting confidence with client teams.',
        },
      ]}
      whyItMatters="Payroll accuracy directly impacts employee trust and regulatory standing. Disciplined back-office execution lets your firm offer reliable payroll services without tying up internal advisory talent."
    />
  );
}
