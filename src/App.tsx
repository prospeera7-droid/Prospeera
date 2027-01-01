import { Routes, Route, Navigate } from 'react-router-dom';
import { BackgroundPaths } from '@/components/BackgroundPaths';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { Toaster } from '@/components/ui/toaster';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { FirebaseProvider } from '@/components/FirebaseProvider';
import HomePage from '@/pages/HomePage';
import AboutPage from '@/pages/AboutPage';
import ServicesPage from '@/pages/ServicesPage';
import InsightsPage from '@/pages/InsightsPage';
import ContactPage from '@/pages/ContactPage';
import AdminLeadsPage from '@/pages/AdminLeadsPage';
import BookkeepingPage from '@/pages/services/BookkeepingPage';
import AccountingPage from '@/pages/services/AccountingPage';
import TaxPage from '@/pages/services/TaxPage';
import PayrollManagementPage from '@/pages/services/PayrollManagementPage';
import FinancialReportingPage from '@/pages/services/FinancialReportingPage';
import BusinessAdvisoryPage from '@/pages/services/BusinessAdvisoryPage';

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <div className="relative min-h-screen flex flex-col bg-background font-sans antialiased overflow-x-clip">
          <ScrollToTop />
          <BackgroundPaths />
          <Header />
          <main className="flex-grow pt-28 relative z-10">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/services/bookkeeping-data-entry" element={<BookkeepingPage />} />
              <Route path="/services/accounting" element={<AccountingPage />} />
              <Route path="/services/tax-planning-preparation-support" element={<TaxPage />} />
              <Route path="/services/payroll-management" element={<PayrollManagementPage />} />
              <Route path="/services/financial-reporting" element={<FinancialReportingPage />} />
              <Route path="/services/business-advisory-support" element={<BusinessAdvisoryPage />} />
              <Route path="/insights" element={<InsightsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/admin" element={<AdminLeadsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <Toaster />
        </div>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
