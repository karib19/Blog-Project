import { useState } from "react";
import { LuCircleCheck, LuFlag, LuX } from "react-icons/lu";
import api from "../../api/axios";

const REPORT_REASONS = [
  { value: "spam", label: "Spam or Advertisement" },
  { value: "harassment", label: "Harassment or Bullying" },
  { value: "hate_speech", label: "Hate Speech" },
  { value: "misinformation", label: "Misinformation" },
  { value: "nsfw", label: "Inappropriate / NSFW Content" },
  { value: "other", label: "Other" },
];

/**
 * ব্যবহার:
 *
 * <ReportModal
 *   isOpen={showReportModal}
 *   onClose={() => setShowReportModal(false)}
 *   targetType="post"        // অথবা "comment"
 *   targetId={post.id}
 * />
 */
function ReportModal({ isOpen, onClose, targetType, targetId }) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const resetAndClose = () => {
    setReason("");
    setDetails("");
    setSubmitted(false);
    setError("");
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!reason) {
      setError("Please select a reason.");
      return;
    }

    setSubmitting(true);
    setError("");

    const payload = {
      reason,
      details,
      [targetType]: targetId, // { post: id } অথবা { comment: id }
    };

    try {
      await api.post("reports/", payload);
      setSubmitted(true);
    } catch (err) {
      const message =
        err.response?.data?.non_field_errors?.[0] ||
        err.response?.data?.detail ||
        "Failed to submit report. Please try again.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 backdrop-blur-sm"
      onClick={resetAndClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        {submitted ? (
          // ================= SUCCESS STATE =================
          <div className="py-6 text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:ring-emerald-900/50">
              <LuCircleCheck className="h-7 w-7" />
            </div>
            <h3
              id="report-modal-title"
              className="mb-2 text-xl font-semibold text-slate-900 dark:text-white"
              style={{ fontFamily: "var(--font-serif, serif)" }}
            >
              Report Submitted
            </h3>
            <p className="mb-6 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Thank you for helping keep our community safe. Our team will
              review this shortly.
            </p>
            <button
              onClick={resetAndClose}
              className="w-full rounded-xl bg-rose-800 py-3 font-semibold text-white shadow-lg shadow-rose-900/20 transition hover:bg-rose-900 dark:bg-rose-600 dark:hover:bg-rose-500"
            >
              Close
            </button>
          </div>
        ) : (
          // ================= FORM STATE =================
          <form onSubmit={handleSubmit}>
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-600 ring-1 ring-red-100 dark:bg-red-950/40 dark:text-red-400 dark:ring-red-900/50">
                  <LuFlag className="h-5 w-5" />
                </div>
                <h3
                  id="report-modal-title"
                  className="text-xl font-semibold text-slate-900 dark:text-white"
                  style={{ fontFamily: "var(--font-serif, serif)" }}
                >
                  Report {targetType === "comment" ? "Comment" : "Post"}
                </h3>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                aria-label="Close"
              >
                <LuX className="h-5 w-5" />
              </button>
            </div>

            <fieldset className="mb-5">
              <legend className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                Why are you reporting this?
              </legend>

              <div className="space-y-2">
                {REPORT_REASONS.map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${reason === option.value
                      ? "border-rose-700 bg-rose-50 font-medium text-rose-800 dark:border-rose-600 dark:bg-rose-950/30 dark:text-rose-300"
                      : "border-slate-200 text-slate-700 hover:border-rose-300 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800/60"
                      }`}
                  >
                    <input
                      type="radio"
                      name="reason"
                      value={option.value}
                      checked={reason === option.value}
                      onChange={(e) => setReason(e.target.value)}
                      className="accent-rose-700"
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mb-4">
              <label
                htmlFor="report-details"
                className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Additional details (optional)
              </label>

              <textarea
                id="report-details"
                rows="3"
                maxLength={500}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Provide any extra context that could help our review..."
                className="w-full resize-none rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-rose-800 focus:ring-4 focus:ring-rose-800/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-rose-500 dark:focus:ring-rose-500/20"
              />
            </div>

            {error && (
              <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
                {error}
              </p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={resetAndClose}
                className="flex-1 rounded-xl border border-slate-300 py-3 font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className={`flex-1 rounded-xl py-3 font-semibold text-white shadow-lg transition ${submitting
                  ? "cursor-not-allowed bg-slate-400 shadow-none dark:bg-slate-700"
                  : "bg-rose-800 shadow-rose-900/20 hover:bg-rose-900 dark:bg-rose-600 dark:hover:bg-rose-500"
                  }`}
              >
                {submitting ? "Submitting..." : "Submit Report"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default ReportModal;
