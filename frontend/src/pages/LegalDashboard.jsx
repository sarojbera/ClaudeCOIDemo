import { useState, useEffect } from 'react';
import { QUESTIONS } from '../data/questions';
import api from '../api';

const STATUS_CFG = {
  PENDING:          { label: 'Pending Review',  cls: 'bg-amber-100 text-amber-800 border border-amber-200' },
  UNDER_REVIEW:     { label: 'Under Review',    cls: 'bg-blue-100 text-blue-800 border border-blue-200' },
  CLEARED:          { label: 'Cleared',          cls: 'bg-green-100 text-green-800 border border-green-200' },
  ACTION_REQUIRED:  { label: 'Action Required', cls: 'bg-red-100 text-red-800 border border-red-200' },
};

const TRIGGER_CFG = {
  ONBOARDING: { label: 'Onboarding', cls: 'bg-purple-100 text-purple-700' },
  ANNUAL:     { label: 'Annual',     cls: 'bg-indigo-100 text-indigo-700' },
  AD_HOC:     { label: 'Ad-hoc',     cls: 'bg-orange-100 text-orange-700' },
};

const STATUS_OPTIONS = [
  { value: 'PENDING',         label: 'Pending Review' },
  { value: 'UNDER_REVIEW',    label: 'Under Review' },
  { value: 'CLEARED',         label: 'Cleared' },
  { value: 'ACTION_REQUIRED', label: 'Action Required' },
];

const FILTERS = ['ALL', 'PENDING', 'UNDER_REVIEW', 'CLEARED', 'ACTION_REQUIRED'];

function fmtDate(d) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function StatusBadge({ status }) {
  const s = STATUS_CFG[status] || { label: status, cls: 'bg-gray-100 text-gray-700' };
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${s.cls}`}>{s.label}</span>;
}

function TriggerBadge({ type }) {
  const t = TRIGGER_CFG[type] || { label: type, cls: 'bg-gray-100 text-gray-700' };
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${t.cls}`}>{t.label}</span>;
}

function ReviewModal({ disclosure, onClose, onSave }) {
  const [status, setStatus] = useState(disclosure.status);
  const [legalNotes, setLegalNotes] = useState(disclosure.legalNotes || '');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const answers = disclosure.answers || {};
  const hasChanges = status !== disclosure.status || legalNotes !== (disclosure.legalNotes || '');

  const handleSave = async () => {
    setSaving(true);
    setSaveError('');
    try {
      const { data } = await api.put(`/disclosures/${disclosure.id}`, { status, legalNotes });
      onSave(data);
    } catch (err) {
      setSaveError(err.response?.data?.error || 'Save failed. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col">
        {/* Modal header */}
        <div className="px-6 py-4 border-b flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Disclosure Review</h2>
            <p className="text-sm text-gray-500">{disclosure.user?.name} &bull; #{disclosure.id}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition">
            &times;
          </button>
        </div>

        {/* Modal body */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1">
          {/* Employee + submission info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Employee</p>
              <p className="font-semibold text-gray-800">{disclosure.user?.name}</p>
              <p className="text-sm text-gray-500">{disclosure.user?.email}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 grid grid-cols-2 gap-2 text-sm">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Trigger</p>
                <TriggerBadge type={disclosure.triggerType} />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Submitted</p>
                <p className="text-gray-700 font-medium">{fmtDate(disclosure.submissionDate)}</p>
              </div>
            </div>
          </div>

          {/* Questionnaire responses */}
          <div>
            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">Questionnaire Responses</h3>
            <div className="space-y-3">
              {QUESTIONS.map((q, i) => {
                const ans = answers[q.id] || {};
                const isYes = ans.answer === 'yes';
                return (
                  <div key={q.id} className={`rounded-xl p-4 border ${isYes ? 'border-red-200 bg-red-50' : 'border-gray-100 bg-gray-50'}`}>
                    <div className="flex items-start gap-3">
                      <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-bold ${isYes ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'}`}>
                        {isYes ? 'YES' : 'NO'}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs text-gray-400 mb-0.5">Q{i + 1}</p>
                        <p className="text-sm text-gray-700 mb-1">{q.text}</p>
                        {ans.explanation && (
                          <p className="text-sm text-gray-600 italic border-l-2 border-red-300 pl-3 mt-2">{ans.explanation}</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Workflow management */}
          <div className="border border-blue-100 bg-blue-50 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-blue-800 uppercase tracking-wide">Workflow Management</h3>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Update Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Legal / Compliance Notes
                <span className="ml-1 text-xs font-normal text-gray-400">(visible to employee)</span>
              </label>
              <textarea
                value={legalNotes}
                onChange={(e) => setLegalNotes(e.target.value)}
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none transition bg-white"
                placeholder="Add notes about this disclosure, required actions, or clearance decisions..."
              />
            </div>

            {saveError && (
              <p className="text-sm text-red-600 flex items-center gap-1.5">⚠ {saveError}</p>
            )}
          </div>
        </div>

        {/* Modal footer */}
        <div className="px-6 py-4 border-t flex items-center justify-between shrink-0 bg-gray-50 rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !hasChanges}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LegalDashboard() {
  const [disclosures, setDisclosures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get('/disclosures')
      .then((r) => setDisclosures(r.data))
      .catch(() => setError('Failed to load disclosures. Please refresh.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = (updated) => {
    setDisclosures((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    setSelected(updated);
  };

  const visible = filter === 'ALL' ? disclosures : disclosures.filter((d) => d.status === filter);

  const counts = {
    PENDING:          disclosures.filter((d) => d.status === 'PENDING').length,
    UNDER_REVIEW:     disclosures.filter((d) => d.status === 'UNDER_REVIEW').length,
    CLEARED:          disclosures.filter((d) => d.status === 'CLEARED').length,
    ACTION_REQUIRED:  disclosures.filter((d) => d.status === 'ACTION_REQUIRED').length,
  };

  const filterLabels = {
    ALL:              `All (${disclosures.length})`,
    PENDING:          `Pending (${counts.PENDING})`,
    UNDER_REVIEW:     `Under Review (${counts.UNDER_REVIEW})`,
    CLEARED:          `Cleared (${counts.CLEARED})`,
    ACTION_REQUIRED:  `Action Required (${counts.ACTION_REQUIRED})`,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Compliance Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">Review, evaluate, and manage all employee COI disclosures.</p>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: disclosures.length, color: 'text-gray-900', bg: 'bg-white' },
            { label: 'Pending Review', value: counts.PENDING + counts.UNDER_REVIEW, color: 'text-amber-600', bg: 'bg-amber-50' },
            { label: 'Cleared', value: counts.CLEARED, color: 'text-green-600', bg: 'bg-green-50' },
            { label: 'Action Required', value: counts.ACTION_REQUIRED, color: 'text-red-600', bg: 'bg-red-50' },
          ].map((s) => (
            <div key={s.label} className={`${s.bg} rounded-xl p-5 shadow-sm border border-gray-100`}>
              <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-1 font-medium">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Main table card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Filter tabs */}
          <div className="px-6 pt-4 pb-0 border-b border-gray-100">
            <div className="flex gap-1 overflow-x-auto pb-4">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    filter === f
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                  }`}
                >
                  {filterLabels[f]}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : error ? (
            <div className="p-6 text-center text-red-600 text-sm">{error}</div>
          ) : visible.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">📭</p>
              <p className="font-medium text-gray-600">No disclosures found</p>
              <p className="text-sm mt-1">
                {filter !== 'ALL' ? 'Try selecting a different filter.' : 'No disclosures have been submitted yet.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs font-bold text-gray-400 uppercase tracking-wider bg-gray-50">
                    <th className="px-6 py-3 text-left">#</th>
                    <th className="px-6 py-3 text-left">Employee</th>
                    <th className="px-6 py-3 text-left">Trigger</th>
                    <th className="px-6 py-3 text-left">Submitted</th>
                    <th className="px-6 py-3 text-left">Status</th>
                    <th className="px-6 py-3 text-left">Conflicts Flagged</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {visible.map((d) => {
                    const answers = d.answers || {};
                    const yesCount = Object.values(answers).filter((a) => a?.answer === 'yes').length;
                    return (
                      <tr key={d.id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4 text-gray-400 font-mono text-xs">#{d.id}</td>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-gray-800">{d.user?.name}</p>
                          <p className="text-xs text-gray-400">{d.user?.email}</p>
                        </td>
                        <td className="px-6 py-4"><TriggerBadge type={d.triggerType} /></td>
                        <td className="px-6 py-4 text-gray-600 whitespace-nowrap">{fmtDate(d.submissionDate)}</td>
                        <td className="px-6 py-4"><StatusBadge status={d.status} /></td>
                        <td className="px-6 py-4">
                          {yesCount > 0 ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                              ⚠ {yesCount} item{yesCount !== 1 ? 's' : ''}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">None</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => setSelected(d)}
                            className="px-4 py-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 border border-blue-200 hover:border-blue-400 rounded-lg hover:bg-blue-50 transition"
                          >
                            Review
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {selected && (
        <ReviewModal
          disclosure={selected}
          onClose={() => setSelected(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
