import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { PageMeta } from '@/components/PageMeta';
import { useFirebase } from '@/components/FirebaseProvider';
import { useToast } from '@/hooks/use-toast';
import {
  db,
  ADMIN_EMAIL,
  LEAD_STATUSES,
  OperationType,
  handleFirestoreError,
  type LeadRecord,
  type LeadStatus,
} from '@/lib/firebase';
import {
  Download,
  Loader2,
  LogOut,
  Mail,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';

function formatDate(lead: LeadRecord): string {
  if (!lead.createdAt) return 'Just now';
  try {
    return lead.createdAt.toDate().toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

function escapeCsvCell(value: string): string {
  // Neutralize spreadsheet formula injection and escape double quotes cleanly
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

const statusToneClasses: Record<LeadStatus, string> = {
  New: 'border-primary/40 bg-primary/10 text-primary',
  Contacted: 'border-foreground/30 bg-foreground/10 text-foreground',
  Booked: 'border-emerald-600/40 bg-emerald-600/10 text-emerald-700',
  Closed: 'border-muted-foreground/30 bg-muted text-muted-foreground',
};

export default function AdminLeadsPage() {
  const { authReady, user, isAdmin, authError, signInWithGoogle, signOutUser } = useFirebase();
  const { toast } = useToast();

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);
  const [filterStatus, setFilterStatus] = useState<'All' | LeadStatus>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setLeads([]);
      setLoadingLeads(false);
      return;
    }

    setLoadingLeads(true);
    const pathForQuery = 'leads';
    const q = query(
      collection(db, pathForQuery),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const nextLeads: LeadRecord[] = snapshot.docs.map((snap) => {
          const data = snap.data();
          return {
            id: snap.id,
            name: typeof data.name === 'string' ? data.name : '',
            email: typeof data.email === 'string' ? data.email : '',
            service: typeof data.service === 'string' ? data.service : '',
            software: typeof data.software === 'string' ? data.software : '',
            message: typeof data.message === 'string' ? data.message : '',
            status: LEAD_STATUSES.includes(data.status as LeadStatus)
              ? (data.status as LeadStatus)
              : 'New',
            notes: typeof data.notes === 'string' ? data.notes : '',
            createdAt: data.createdAt ?? null,
            updatedAt: data.updatedAt ?? null,
          };
        });
        setLeads(nextLeads);
        setLoadingLeads(false);
      },
      (error) => {
        setLoadingLeads(false);
        try {
          handleFirestoreError(error, OperationType.LIST, pathForQuery);
        } catch (structuredError) {
          setFatalError(
            structuredError instanceof Error
              ? structuredError
              : new Error(String(structuredError))
          );
        }
      }
    );

    return () => unsubscribe();
  }, [authReady, user, isAdmin]);

  const counts = useMemo(() => {
    const totals: Record<'All' | LeadStatus, number> = {
      All: leads.length,
      New: 0,
      Contacted: 0,
      Booked: 0,
      Closed: 0,
    };
    for (const lead of leads) {
      totals[lead.status] += 1;
    }
    return totals;
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return leads.filter((lead) => {
      if (filterStatus !== 'All' && lead.status !== filterStatus) return false;
      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.service.toLowerCase().includes(q) ||
        lead.software.toLowerCase().includes(q) ||
        lead.message.toLowerCase().includes(q) ||
        lead.notes.toLowerCase().includes(q)
      );
    });
  }, [leads, filterStatus, searchTerm]);

  const handleStatusChange = async (lead: LeadRecord, nextStatus: LeadStatus) => {
    if (lead.status === nextStatus) return;
    setSavingId(lead.id);
    const path = `leads/${lead.id}`;
    try {
      await updateDoc(doc(db, 'leads', lead.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      toast({
        title: 'Status Updated',
        description: `${lead.name} marked as ${nextStatus}.`,
      });
    } catch (error) {
      toast({
        title: 'Update Failed',
        description: 'Could not update lead status. Please try again.',
        variant: 'destructive',
      });
      try {
        handleFirestoreError(error, OperationType.UPDATE, path);
      } catch (structuredError) {
        setFatalError(
          structuredError instanceof Error
            ? structuredError
            : new Error(String(structuredError))
        );
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveNotes = async (lead: LeadRecord) => {
    const nextNotes = (notesDraft[lead.id] ?? lead.notes).slice(0, 2000);
    setSavingId(lead.id);
    const path = `leads/${lead.id}`;
    try {
      await updateDoc(doc(db, 'leads', lead.id), {
        notes: nextNotes,
        updatedAt: serverTimestamp(),
      });
      setNotesDraft((prev) => {
        const copy = { ...prev };
        delete copy[lead.id];
        return copy;
      });
      toast({
        title: 'Notes Saved',
        description: `Saved internal notes for ${lead.name}.`,
      });
    } catch (error) {
      toast({
        title: 'Save Failed',
        description: 'Could not save notes. Please try again.',
        variant: 'destructive',
      });
      try {
        handleFirestoreError(error, OperationType.UPDATE, path);
      } catch (structuredError) {
        setFatalError(
          structuredError instanceof Error
            ? structuredError
            : new Error(String(structuredError))
        );
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (lead: LeadRecord) => {
    setSavingId(lead.id);
    const path = `leads/${lead.id}`;
    try {
      await deleteDoc(doc(db, 'leads', lead.id));
      setConfirmDeleteId(null);
      toast({
        title: 'Lead Deleted',
        description: `Removed ${lead.name} from the lead tracker.`,
      });
    } catch (error) {
      toast({
        title: 'Delete Failed',
        description: 'Could not delete lead. Please try again.',
        variant: 'destructive',
      });
      try {
        handleFirestoreError(error, OperationType.DELETE, path);
      } catch (structuredError) {
        setFatalError(
          structuredError instanceof Error
            ? structuredError
            : new Error(String(structuredError))
        );
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Date',
      'Name',
      'Email',
      'Service',
      'Software',
      'Status',
      'Message',
      'Notes',
    ];
    const rows = filteredLeads.map((lead) =>
      [
        formatDate(lead),
        lead.name,
        lead.email,
        lead.service,
        lead.software,
        lead.status,
        lead.message,
        lead.notes,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `prospeera-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!authReady) {
    return (
      <div className="container mx-auto px-4 py-24 flex justify-center">
        <PageMeta title="Admin Leads | Prospeera" description="Private Prospeera lead tracker." />
        <Card className="w-full max-w-md bg-background/90 shadow-xl">
          <CardContent className="py-12 flex flex-col items-center gap-3 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <p className="text-sm">Checking session...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20 flex justify-center">
        <PageMeta title="Admin Sign In | Prospeera" description="Private Prospeera lead tracker." />
        <Card className="w-full max-w-md bg-background/90 shadow-xl text-center">
          <CardHeader className="space-y-2">
            <div className="mx-auto w-12 h-12 rounded-full bg-foreground/10 flex items-center justify-center mb-1">
              <ShieldCheck className="h-6 w-6 text-foreground" />
            </div>
            <CardTitle className="text-2xl">Admin Lead Tracker</CardTitle>
            <CardDescription>
              Sign in with the authorized Google account to view and manage contact form inquiries.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {authError && (
              <p className="text-sm text-destructive bg-destructive/10 rounded-md p-3">
                {authError}
              </p>
            )}
            <Button size="lg" className="w-full rounded-full" onClick={signInWithGoogle}>
              Sign in with Google
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-20 flex justify-center">
        <PageMeta title="Access Denied | Prospeera" description="Private Prospeera lead tracker." />
        <Card className="w-full max-w-md bg-background/90 shadow-xl text-center">
          <CardHeader className="space-y-2">
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-1">
              <ShieldAlert className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-2xl">Access Denied</CardTitle>
            <CardDescription>
              Signed in as <span className="font-medium text-foreground">{user.email}</span>. This
              dashboard is restricted to <span className="font-medium">{ADMIN_EMAIL}</span> or an
              authorized admin account.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full rounded-full" onClick={signOutUser}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8 max-w-7xl">
      <PageMeta title="Admin Leads | Prospeera" description="Private Prospeera lead tracker." />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Lead Tracker</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Signed in as {user.email} · Showing latest 50 inquiries
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="rounded-full"
            onClick={handleExportCsv}
            disabled={filteredLeads.length === 0}
          >
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Button variant="outline" className="rounded-full" onClick={signOutUser}>
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {(['All', ...LEAD_STATUSES] as const).map((status) => {
          const active = filterStatus === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              className={`rounded-xl border p-4 text-left transition-shadow shadow-md bg-background/90 ${
                active ? 'ring-2 ring-primary border-primary' : 'hover:shadow-lg'
              }`}
            >
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                {status}
              </p>
              <p className="text-2xl font-bold mt-1 tabular-nums">{counts[status]}</p>
            </button>
          );
        })}
      </div>

      <Card className="bg-background/90 shadow-xl">
        <CardContent className="p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search name, email, service, software..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <p className="text-sm text-muted-foreground shrink-0">
            Showing {filteredLeads.length} of {leads.length}
          </p>
        </CardContent>
      </Card>

      {loadingLeads ? (
        <Card className="bg-background/90 shadow-xl">
          <CardContent className="py-12 flex flex-col items-center gap-3 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <p className="text-sm">Loading leads...</p>
          </CardContent>
        </Card>
      ) : filteredLeads.length === 0 ? (
        <Card className="bg-background/90 shadow-xl">
          <CardContent className="py-12 text-center text-muted-foreground">
            {leads.length === 0
              ? 'No leads yet. Submissions from your contact form will appear here instantly.'
              : 'No leads match your current filter or search.'}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredLeads.map((lead) => {
            const draftValue = notesDraft[lead.id] ?? lead.notes;
            const hasNoteChange = draftValue !== lead.notes;
            const isBusy = savingId === lead.id;

            return (
              <Card key={lead.id} className="bg-background/90 shadow-xl">
                <CardHeader className="pb-3">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle className="text-xl">{lead.name}</CardTitle>
                        <span
                          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${statusToneClasses[lead.status]}`}
                        >
                          {lead.status}
                        </span>
                      </div>
                      <CardDescription className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <a
                          href={`mailto:${lead.email}`}
                          className="inline-flex items-center gap-1.5 text-foreground hover:underline"
                        >
                          <Mail className="h-3.5 w-3.5 text-primary" />
                          {lead.email}
                        </a>
                        <span>{formatDate(lead)}</span>
                        {lead.service && <span>Service: {lead.service}</span>}
                        {lead.software && <span>Software: {lead.software}</span>}
                      </CardDescription>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <select
                        aria-label={`Status for ${lead.name}`}
                        value={lead.status}
                        disabled={isBusy}
                        onChange={(e) =>
                          handleStatusChange(lead, e.target.value as LeadStatus)
                        }
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {LEAD_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      {confirmDeleteId === lead.id ? (
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={isBusy}
                            onClick={() => handleDelete(lead)}
                          >
                            Confirm
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="icon"
                          variant="outline"
                          disabled={isBusy}
                          aria-label={`Delete lead ${lead.name}`}
                          onClick={() => setConfirmDeleteId(lead.id)}
                        >
                          <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-lg bg-foreground/5 p-3.5 text-sm whitespace-pre-wrap leading-relaxed">
                    {lead.message}
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor={`notes-${lead.id}`}
                      className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                    >
                      Private Internal Notes
                    </label>
                    <Textarea
                      id={`notes-${lead.id}`}
                      value={draftValue}
                      maxLength={2000}
                      placeholder="Add call summary, follow-up date, or proposal details..."
                      className="min-h-[76px]"
                      onChange={(e) =>
                        setNotesDraft((prev) => ({
                          ...prev,
                          [lead.id]: e.target.value,
                        }))
                      }
                    />
                    {hasNoteChange && (
                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          disabled={isBusy}
                          onClick={() => handleSaveNotes(lead)}
                          className="rounded-full"
                        >
                          {isBusy ? (
                            <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Save className="mr-2 h-3.5 w-3.5" />
                          )}
                          Save Notes
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
