import { useEffect, useState } from 'react';
import { Download, CheckCircle2, RefreshCw } from 'lucide-react';
import { api } from '../../../services/api';
import { formatINR } from '../../../data/brandDefaults';

export default function EnquiriesTab({ fixedType = null, onSiteChanged }) {
  const [rows, setRows] = useState([]);
  const [typeFilter, setTypeFilter] = useState(fixedType || 'all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [notesDraft, setNotesDraft] = useState({});
  const [msg, setMsg] = useState('');

  const activeType = fixedType || typeFilter;

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.getEnquiries({ type: activeType, status: statusFilter });
      setRows(res.data || []);
      const drafts = {};
      (res.data || []).forEach((r) => {
        drafts[`${r.enquiry_category}-${r.id}`] = r.admin_notes || '';
      });
      setNotesDraft(drafts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [activeType, statusFilter]);

  const handleStatusUpdate = async (row, nextStatus) => {
    const key = `${row.enquiry_category}-${row.id}`;
    await api.updateEnquiryStatus(row.enquiry_category, row.id, {
      status: nextStatus,
      admin_notes: notesDraft[key] ?? '',
    });
    setMsg(`Updated ${row.reference_number} to "${nextStatus}".`);
    await load();
    await onSiteChanged?.();
  };

  const exportUrl = api.getExportEnquiriesUrl({ type: activeType, status: statusFilter });

  const heading =
    fixedType === 'membership'
      ? 'Membership Enquiries'
      : fixedType === 'contact'
      ? 'Contact Enquiries'
      : 'Enquiry Management';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#191B24]">{heading}</h2>
          <p className="text-xs text-[#5F6577]">
            Review submissions stored in MySQL, update follow-up status, and export CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!fixedType && (
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-xl bg-white border border-[#E8EAF0] px-3 py-2 text-xs font-bold text-[#191B24]"
            >
              <option value="all">All Types</option>
              <option value="membership">Membership Enquiries</option>
              <option value="contact">Contact Enquiries</option>
            </select>
          )}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl bg-white border border-[#E8EAF0] px-3 py-2 text-xs font-bold text-[#191B24]"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="resolved">Resolved</option>
          </select>

          <button
            type="button"
            onClick={load}
            className="rounded-xl bg-white border border-[#E8EAF0] p-2 text-[#5F6577] hover:text-[#191B24] cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </button>

          <a
            href={exportUrl}
            className="inline-flex items-center gap-1.5 rounded-xl brand-gradient-bg px-4 py-2 text-xs font-bold text-white shadow-xs"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
        </div>
      </div>

      {msg && (
        <div className="rounded-2xl bg-[#F1FAF4] border border-[#4CAF78]/35 px-4 py-2.5 text-xs font-medium text-[#2F7D4E] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {msg}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl bg-white border border-[#E8EAF0] p-8 text-center text-sm text-[#5F6577]">
          Loading enquiries...
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E8EAF0] p-8 text-center text-sm text-[#5F6577]">
          No enquiries recorded under this filter yet.
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((row) => {
            const key = `${row.enquiry_category}-${row.id}`;
            return (
              <div key={key} className="rounded-3xl bg-white border border-[#E8EAF0] p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#F04438]">
                        {row.reference_number}
                      </span>
                      <span className="rounded-full bg-[#FFF7F2] border border-[#E8EAF0] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#5F6577]">
                        {row.enquiry_category}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                          row.status === 'resolved'
                            ? 'bg-[#F1FAF4] text-[#2F7D4E] border border-[#4CAF78]/30'
                            : row.status === 'contacted'
                            ? 'bg-[#F2F7FE] text-[#2B6CB0] border border-[#4A90E2]/30'
                            : 'bg-[#FFF7F2] text-[#F04438] border border-[#F04438]/25'
                        }`}
                      >
                        {row.status}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-[#191B24]">
                      {row.customer_name} · <span className="text-[#4A90E2]">{row.mobile_number}</span>
                    </h3>
                    {row.email && <p className="text-xs text-[#5F6577]">{row.email}</p>}
                  </div>
                  <div className="text-xs text-[#5F6577]">{row.created_at}</div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs bg-[#FFF7F2] rounded-2xl p-3.5 border border-[#E8EAF0]">
                  <div>
                    <span className="font-bold text-[#5F6577]">Plan / Topic:</span>{' '}
                    <span className="text-[#191B24] font-semibold">
                      {row.plan_name_snapshot}
                      {row.plan_price_snapshot ? ` (${formatINR(row.plan_price_snapshot)})` : ''}
                    </span>
                  </div>
                  {row.fitness_goal && (
                    <div>
                      <span className="font-bold text-[#5F6577]">Goal / Subject:</span>{' '}
                      <span className="text-[#191B24]">{row.fitness_goal}</span>
                    </div>
                  )}
                  {row.preferred_time && (
                    <div>
                      <span className="font-bold text-[#5F6577]">Preferred Timing:</span>{' '}
                      <span className="text-[#191B24]">{row.preferred_time}</span>
                    </div>
                  )}
                  {row.wants_gym_visit !== null && (
                    <div>
                      <span className="font-bold text-[#5F6577]">Visit Requested:</span>{' '}
                      <span className="text-[#191B24] font-semibold">
                        {Number(row.wants_gym_visit) === 1 ? 'Yes' : 'No'}
                      </span>
                    </div>
                  )}
                  {row.details && (
                    <div className="sm:col-span-3 text-[#191B24]">
                      <span className="font-bold text-[#5F6577]">Details:</span> {row.details}
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <input
                    type="text"
                    placeholder="Admin follow-up notes..."
                    value={notesDraft[key] ?? ''}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    className="flex-1 rounded-xl bg-[#F8F9FC] border border-[#E8EAF0] px-3.5 py-2 text-xs text-[#191B24]"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(row, 'contacted')}
                      className="rounded-xl bg-[#F2F7FE] border border-[#4A90E2]/30 px-3 py-2 text-xs font-bold text-[#2B6CB0] hover:bg-[#4A90E2] hover:text-white transition-colors cursor-pointer"
                    >
                      Mark Contacted
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(row, 'resolved')}
                      className="rounded-xl bg-[#F1FAF4] border border-[#4CAF78]/35 px-3 py-2 text-xs font-bold text-[#2F7D4E] hover:bg-[#4CAF78] hover:text-white transition-colors cursor-pointer"
                    >
                      Mark Resolved
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(row, row.status)}
                      className="rounded-xl bg-[#F8F9FC] border border-[#E8EAF0] px-3 py-2 text-xs font-bold text-[#191B24] cursor-pointer"
                    >
                      Save Note
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
