import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QUESTIONS } from '../data/questions';
import api from '../api';

const TRIGGERS = [
  {
    value: 'ONBOARDING',
    label: 'Onboarding',
    description: 'Post-offer disclosure for new hires prior to starting employment.',
    color: 'border-purple-300 bg-purple-50 text-purple-700',
    activeColor: 'border-purple-500 bg-purple-100 ring-2 ring-purple-400',
  },
  {
    value: 'ANNUAL',
    label: 'Annual',
    description: 'Scheduled yearly compliance certification for all employees.',
    color: 'border-indigo-300 bg-indigo-50 text-indigo-700',
    activeColor: 'border-indigo-500 bg-indigo-100 ring-2 ring-indigo-400',
  },
  {
    value: 'AD_HOC',
    label: 'Ad-hoc',
    description: 'Unscheduled disclosure when a new conflict arises during employment.',
    color: 'border-orange-300 bg-orange-50 text-orange-700',
    activeColor: 'border-orange-500 bg-orange-100 ring-2 ring-orange-400',
  },
];

function initAnswers() {
  return Object.fromEntries(QUESTIONS.map((q) => [q.id, { answer: '', explanation: '' }]));
}

export default function COIForm() {
  const navigate = useNavigate();
  const [trigger, setTrigger] = useState('');
  const [answers, setAnswers] = useState(initAnswers());
  const [certified, setCertified] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  const setAnswer = (qId, field, value) =>
    setAnswers((prev) => ({ ...prev, [qId]: { ...prev[qId], [field]: value } }));

  const allAnswered = QUESTIONS.every((q) => answers[q.id]?.answer !== '');
  const canSubmit = trigger && allAnswered && certified;

  const handleSubmit = async (evt) => {
    evt.preventDefault();
    if (!canSubmit) return;
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/disclosures', { triggerType: trigger, answers });
      setSubmitted(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-10 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-5 text-3xl">✓</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Disclosure Submitted</h2>
          <p className="text-gray-500 text-sm mb-6">
            Your COI disclosure has been received and is pending review by the Legal &amp; Compliance team.
            You will be notified once a decision has been made.
          </p>
          <div className="bg-gray-50 rounded-xl p-4 text-sm text-left space-y-2 mb-6">
            <div className="flex justify-between">
              <span className="text-gray-500">Disclosure ID</span>
              <span className="font-semibold text-gray-700">#{submitted.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Trigger Type</span>
              <span className="font-semibold text-gray-700">{submitted.triggerType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Status</span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">Pending Review</span>
            </div>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition text-sm"
          >
            ← Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Page header */}
        <div className="mb-7">
          <Link to="/dashboard" className="text-sm text-gray-400 hover:text-gray-600 transition">← Back to Dashboard</Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">Conflict of Interest Disclosure</h1>
          <p className="text-gray-500 text-sm mt-1">
            Complete this questionnaire honestly and thoroughly. All disclosures are treated confidentially by the Legal &amp; Compliance team.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Step 1: Trigger type */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-bold text-gray-800 mb-1">Step 1 — Submission Trigger</h2>
            <p className="text-sm text-gray-500 mb-4">Select the reason for this disclosure.</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {TRIGGERS.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setTrigger(t.value)}
                  className={`relative p-4 rounded-xl border-2 text-left transition ${trigger === t.value ? t.activeColor : `border-gray-200 hover:border-gray-300 bg-white`}`}
                >
                  {trigger === t.value && (
                    <span className="absolute top-2 right-2 text-xs">✓</span>
                  )}
                  <p className="font-bold text-sm mb-1">{t.label}</p>
                  <p className="text-xs text-gray-500 leading-snug">{t.description}</p>
                </button>
              ))}
            </div>
            {!trigger && (
              <p className="text-xs text-amber-600 mt-3">Please select a trigger type to continue.</p>
            )}
          </div>

          {/* Step 2: Questionnaire */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-bold text-gray-800 mb-1">Step 2 — Questionnaire</h2>
            <p className="text-sm text-gray-500 mb-5">Answer all {QUESTIONS.length} questions. Where you answer "Yes", provide a brief explanation.</p>

            <div className="space-y-6">
              {QUESTIONS.map((q, idx) => {
                const ans = answers[q.id];
                return (
                  <div key={q.id} className="pb-6 border-b border-gray-100 last:border-0 last:pb-0">
                    <div className="flex gap-3 mb-2">
                      <span className="shrink-0 w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-bold mt-0.5">
                        {idx + 1}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-gray-800 leading-snug">{q.text}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{q.hint}</p>
                      </div>
                    </div>

                    <div className="flex gap-3 ml-9 mb-3">
                      {['yes', 'no'].map((val) => (
                        <label
                          key={val}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 cursor-pointer transition text-sm font-semibold select-none
                            ${ans.answer === val
                              ? val === 'yes' ? 'border-red-400 bg-red-50 text-red-700' : 'border-green-400 bg-green-50 text-green-700'
                              : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'}`}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            value={val}
                            checked={ans.answer === val}
                            onChange={() => setAnswer(q.id, 'answer', val)}
                            className="sr-only"
                          />
                          {val === 'yes' ? 'Yes' : 'No'}
                        </label>
                      ))}
                    </div>

                    {ans.answer === 'yes' && (
                      <div className="ml-9">
                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                          Please explain <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          value={ans.explanation}
                          onChange={(e) => setAnswer(q.id, 'explanation', e.target.value)}
                          rows={3}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition"
                          placeholder="Provide specific details about this potential conflict..."
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 3: Certification */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-bold text-gray-800 mb-3">Step 3 — Certification</h2>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4 text-sm text-gray-700 leading-relaxed">
              I certify that the information provided above is true, complete, and accurate to the best of my knowledge and belief.
              I understand that providing false or misleading information is a violation of company policy and applicable law, and may
              result in disciplinary action up to and including termination of employment.
            </div>
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={certified}
                onChange={(e) => setCertified(e.target.checked)}
                className="mt-0.5 w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700 group-hover:text-gray-900 transition">
                I have read and agree to the certification statement above, and I understand my obligations under the company's
                Conflict of Interest Policy.
              </span>
            </label>
          </div>

          {/* Error + Submit */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-start gap-2">
              <span className="mt-0.5">⚠</span> {error}
            </div>
          )}

          <div className="flex items-center justify-between gap-4">
            <Link to="/dashboard" className="px-5 py-2.5 text-sm text-gray-600 hover:text-gray-800 transition">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={!canSubmit || submitting}
              className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {submitting ? 'Submitting...' : 'Submit Disclosure'}
            </button>
          </div>

          {!canSubmit && !submitting && (
            <p className="text-xs text-center text-gray-400">
              {!trigger ? 'Select a trigger type' : !allAnswered ? 'Answer all questions' : 'Check the certification box'} to enable submission.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
