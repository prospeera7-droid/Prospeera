import React from 'react';

interface SoftwareItem {
  name: string;
  code: string;
  category: string;
  markColor: string;
}

const softwareStack: SoftwareItem[] = [
  {
    name: 'QuickBooks',
    code: 'QB',
    category: 'Online & Desktop Accounting',
    markColor: 'bg-[#108000] text-white',
  },
  {
    name: 'Xero',
    code: 'XR',
    category: 'Cloud Ledger & Reconciliation',
    markColor: 'bg-[#13B5EA] text-white',
  },
  {
    name: 'Zoho Books',
    code: 'ZB',
    category: 'Invoicing & Financial Workflows',
    markColor: 'bg-[#145D99] text-white',
  },
  {
    name: 'Tally',
    code: 'TL',
    category: 'Compliance & Reporting Suite',
    markColor: 'bg-[#1F2937] text-white',
  },
];

export const SoftwareStack: React.FC = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {softwareStack.map((item) => (
        <div
          key={item.name}
          className="rounded-lg border border-border bg-background/90 shadow-xl hover:shadow-2xl transition-shadow duration-300 p-6 flex items-center gap-4"
        >
          <div
            className={`h-12 w-12 rounded-md flex items-center justify-center font-display font-bold text-sm tracking-tight shrink-0 ${item.markColor}`}
            aria-hidden="true"
          >
            {item.code}
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-foreground truncate">
              {item.name}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
              {item.category}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
