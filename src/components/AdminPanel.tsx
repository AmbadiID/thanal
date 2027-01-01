import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, Clock, IndianRupee, RefreshCw, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface WithdrawalRequest {
  id: string;
  user_id: string;
  roses_amount: number;
  rupees_amount: number;
  upi_id: string;
  status: string;
  created_at: string;
}

interface AdminPanelProps {
  onClose: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onClose }) => {
  const [requests, setRequests] = useState<WithdrawalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchRequests = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('withdrawal_requests')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setRequests(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const markAsPaid = async (id: string) => {
    setUpdatingId(id);
    await supabase
      .from('withdrawal_requests')
      .update({ status: 'paid' })
      .eq('id', id);
    await fetchRequests();
    setUpdatingId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between bg-slate-900 px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
            <h2 className="text-lg font-bold">അഡ്മിൻ പാനൽ (Withdrawal Requests)</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchRequests}
              className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50">
          {loading ? (
            <p className="text-center text-sm text-slate-500 py-8">വിവരങ്ങൾ ലോഡ് ചെയ്യുന്നു...</p>
          ) : requests.length === 0 ? (
            <p className="text-center text-sm text-slate-500 py-8">
              ഇതുവരെ പണം പിൻവലിക്കാനുള്ള അപേക്ഷകൾ ഒന്നും വന്നിട്ടില്ല.
            </p>
          ) : (
            requests.map((req) => (
              <div
                key={req.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center text-lg font-extrabold text-slate-900">
                      <IndianRupee className="h-4 w-4" />
                      {req.rupees_amount}
                    </span>
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                      {req.roses_amount} Roses
                    </span>
                    {req.status === 'paid' ? (
                      <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" /> Paid
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        <Clock className="h-3 w-3" /> Pending
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-mono font-semibold text-indigo-700">
                    UPI ID: {req.upi_id}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {new Date(req.created_at).toLocaleString('en-IN')}
                  </p>
                </div>

                {req.status !== 'paid' && (
                  <button
                    type="button"
                    disabled={updatingId === req.id}
                    onClick={() => markAsPaid(req.id)}
                    className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:bg-slate-300"
                  >
                    {updatingId === req.id ? 'അപ്‌ഡേറ്റ് ചെയ്യുന്നു...' : 'പണം അയച്ചു (Mark Paid)'}
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;