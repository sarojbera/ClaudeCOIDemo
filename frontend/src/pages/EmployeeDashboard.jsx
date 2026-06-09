import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { QUESTIONS } from '../data/questions';
import api from '../api';

const STATUS = {
  PENDING:          { label: 'Pending Review',  cls: 'bg-amber-100 text-amber-800 border border-amber-200' },
  UNDER_REVIEW:     { label: 'Under Review',    cls: 'bg-blue-100 text-blue-800 border border-blue-200' },
  CLEARED:          { label: 'Cleared',          cls: 'bg-green-100 text-green-800 border border-green-200' },
  ACTION_REQUIRED:  { label: 'Action Required', cls: 'bg-red-100 text-red-800 border border-red-200' },
};

const TRIGGER = {
  ONBOARDING: { label: 'Onboarding', cls: 'bg-purple-100 text-purple-700' },
  ANNUAL:     { label: 'Annual',     cls: 'bg-indigo-100 text-indigo-700' },
  AD_HOC:     { label: 'Ad-hoc',     cls: 'bg-orange-100 text-orange-700' },
};

function fmtDate(d) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function StatusBadge({ status }) {
  const s = STATUS[status] || { label: status, cls: 'bg-gray-100 text-gray-700' };
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${s.cls}`}>{s.label}</span>;
}

function TriggerBadge({ type }) {
  const t = TRIGGER[type] || { label: type, cls: 'bg-gray-100 text-gray-700' };
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${t.cls}`}>{t.label}</span>;
}

function DetailModal({ disclosure, onClose }) {
  if (!disclosure) return null;
  const answers = disclosure.answers || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Disclosure Details</h2>
            <p className="text-sm text-gray-500">Read-only view of your submission</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
        </div>

        <div className="overflow-y-auto p-6 space-y-5">
          <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-xl text-sm">
            <div>
              <p className="text-gray-400 text-xs uppercase tracking-wide font-semibold mb-1">Trigger</p>
              <TriggerBadge type={disclosure.triggerType} />
            </div>
            <div>
              <p className="text-gray-400 text-xs uppercase tracking-wide font-semibold mb-1">Submitted</p>
              <p className="font-medium text-gray-700">{fmtDate(disclosure.submissionDate)}</p>
            </div>
            <div>
              <p className="text-gray-400 text-xs uppercase tracking-wide font-semibold mb-1">Status</p>
              <StatusBadge status={disclosure.status} />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">Questionnaire Responses</h3>
            <div className="space-y-4">
              {QUESTIONS.map((q, i) => {
                const ans = answers[q.id] || {};
                return (
                  <div key={q.id} className="border border-gray-100 rounded-xl p-4">
                    <p className="text-xs font-bold text-gray-400 mb-1">Question {i + 1}</p>
                    <p className="text-sm text-gray-700 mb-2">{q.text}</p>
                    <div className="flex items-start gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${ans.answer === 'yes' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {ans.answer === 'yes' ? 'YES' : 'NO'}
                      </span>
                      {ans.explanation && (
                        <p className="text-sm text-gray-600 italic flex-1">{ans.explanation}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {disclosure.legalNotes && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-xs font-bold text-blue-600 uppercase tracking-wide mb-1">Legal / Compliance Notes</p>
              <p className="text-sm text-gray-700">{disclosure.legalNotes}</p>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const [disclosures, setDisclosures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get('/disclosures')
      .then((r) => setDisclosures(r.data))
      .catch(() => setError('Failed to load your disclosures. Please refresh.'))
      .finally(() => setLoading(false));
  }, []);

  const counts = {
    total: disclosures.length,
    pending: disclosures.filter((d) => d.status === 'PENDING').length,
    underReview: disclosures.filter((d) => d.status === 'UNDER_REVIEW').length,
    cleared: disclosures.filter((d) => d.status === 'CLEARED').length,
    action: disclosures.filter((d) => d.status === 'ACTION_REQUIRED').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name?.split(' ')[0]}</h1>
            <p className="text-gray-500 text-sm mt-0.5">Keep your compliance record up to date.</p>
          </div>
          <Link
            to="/disclose"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition shadow-sm text-sm"
          >
            <span className="text-lg leading-none">+</span>
            Submit New Disclosure
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Submissions', value: counts.total, color: 'text-gray-900' },
            { label: 'Pending Review', value: counts.pending + counts.underReview, color: 'text-amber-600' },
            { label: 'Cleared', value: counts.cleared, color: 'text-green-600' },
            { label: 'Action Required', value: counts.action, color: 'text-red-600' },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-1 font-medium">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Disclosure List */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">Your Disclosure History</h2>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : error ? (
            <div className="p-6 text-center text-red-600 text-sm">{error}</div>
          ) : disclosures.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl">📋</div>
              <p className="text-gray-700 font-semibold mb-1">No disclosures yet</p>
              <p className="text-gray-400 text-sm mb-5">Submit your first COI disclosure to get started.</p>
              <Link to="/disclose" className="inline-flex px-5 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition">
                Submit First Disclosure
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {disclosures.map((d) => (
                <div key={d.id} className="px-6 py-4 hover:bg-gray-50 transition flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <TriggerBadge type={d.triggerType} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-700">{fmtDate(d.submissionDate)}</p>
                      {d.legalNotes && (
                        <p className="text-xs text-gray-400 truncate mt-0.5">
                          Note: {d.legalNotes.substring(0, 70)}{d.legalNotes.length > 70 ? '...' : ''}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <StatusBadge status={d.status} />
                    <button
                      onClick={() => setSelected(d)}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium px-3 py-1 rounded-lg hover:bg-blue-50 transition"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selected && <DetailModal disclosure={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
