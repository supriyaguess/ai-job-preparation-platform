import "../style/home.scss";
import { useNavigate } from "react-router";
import { useState } from "react";
import { useInterview } from "../hooks/useInterview";

const Home = () => {
  const navigate = useNavigate();
  const { generateReport, reports, reportsLoading, reportsError, refreshReports } = useInterview();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    const resumeFile = formData.get("resume");
    const selfDescription = String(formData.get("selfDescription") || "").trim();

    if ((!resumeFile || resumeFile.size === 0) && !selfDescription) {
      setError("Upload a PDF resume or add a short self-description.");
      return;
    }

    setSubmitting(true);

    try {
      const data = await generateReport(formData);
      navigate(`/interview/${data.interviewReport._id}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to generate your interview strategy.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefreshReports = async () => {
    try {
      await refreshReports();
    } catch (requestError) {
      console.error("Refresh recent reports failed:", requestError);
    }
  };

  return (
    <main className="home">
      <header className="home__header">
        <p className="home__eyebrow">Interview preparation</p>
        <h1>
          Create Your Custom <span>Interview Plan</span>
        </h1>
        <p className="home__intro">
          Let our AI analyze the job requirements and your unique profile to
          build a winning strategy.
        </p>
      </header>

      <form className="interview-form" onSubmit={handleSubmit}>
        <section className="interview-form__column interview-form__description">
          <div className="field-heading">
            <label htmlFor="jobDescription">
              <span className="field-icon field-icon--briefcase" aria-hidden="true" />
              Target Job Description
            </label>
            <span className="required-badge">Required</span>
          </div>
          <textarea
            id="jobDescription"
            name="jobDescription"
            maxLength={5000}
            placeholder={`Paste the full job description here...\ne.g. "Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design..."`}
            required
          />
          <span className="field-hint">Up to 5,000 characters</span>
        </section>

        <section className="interview-form__column interview-form__profile">
          <div className="field-heading">
            <h2>
              <span className="field-icon field-icon--user" aria-hidden="true" />
              Your Profile
            </h2>
          </div>

          <div className="resume-field">
            <label className="resume-field__label" htmlFor="resume">
              Upload Resume <span>(Best Results)</span>
            </label>
            <label className="resume-upload" htmlFor="resume">
              <span className="resume-upload__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14.5v3A2.5 2.5 0 0 0 7.5 20h9a2.5 2.5 0 0 0 2.5-2.5v-3"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <strong>Click to upload or drag &amp; drop</strong>
              <span>PDF (Max 3MB)</span>
            </label>
            <input
              className="visually-hidden"
              id="resume"
              name="resume"
              type="file"
              accept=".pdf,application/pdf"
            />
          </div>

          <div className="form-divider" aria-hidden="true">
            <span />
            <span>OR</span>
            <span />
          </div>

          <div className="self-description">
            <label htmlFor="selfDescription">Quick Self-Description</label>
            <textarea
              id="selfDescription"
              name="selfDescription"
              placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
            />
          </div>

          <p className="profile-notice">
            <span aria-hidden="true">i</span>
            Either a resume or a self-description is required to generate a
            personalized plan.
          </p>
        </section>

        <footer className="interview-form__footer">
          <p className="generation-note">
            {error || "AI-Powered Strategy Generation · Approx. 30s"}
          </p>
          <button className="button primary-button generate-button" type="submit" disabled={submitting}>
            <span aria-hidden="true">✦</span>
            {submitting ? "Generating..." : "Generate My Interview Strategy"}
          </button>
        </footer>
      </form>

      <section className="recent-reports" aria-labelledby="recent-reports-title">
        <header className="recent-reports__header">
          <div>
            <p className="home__eyebrow">Your workspace</p>
            <h2 id="recent-reports-title">Recent Reports</h2>
          </div>
          <button
            className="recent-reports__refresh"
            type="button"
            onClick={handleRefreshReports}
            disabled={reportsLoading}
          >
            {reportsLoading ? "Refreshing..." : "Refresh"}
          </button>
        </header>
        {reportsError && <p className="recent-reports__message recent-reports__message--error">{reportsError}</p>}
        {!reportsLoading && !reportsError && reports.length === 0 && (
          <p className="recent-reports__message">Your generated reports will appear here.</p>
        )}
        {reports.length > 0 && (
          <div className="recent-reports__list">
            {reports.map((report) => {
              const score =
                typeof report.matchScore === "number"
                  ? report.matchScore
                  : report.matchScore?.score;

              return (
                <button
                  className="recent-report"
                  key={report._id}
                  type="button"
                  onClick={() => navigate(`/interview/${report._id}`)}
                >
                  <span className="recent-report__copy">
                    <strong>{report.title || "Interview Preparation Report"}</strong>
                    <span>
                      {report.createdAt
                        ? new Date(report.createdAt).toLocaleDateString()
                        : "Recently generated"}
                    </span>
                  </span>
                  {Number.isFinite(score) && <span className="recent-report__score">{score}% match</span>}
                </button>
              );
            })}
          </div>
        )}
      </section>

      <footer className="home__footer" aria-label="Helpful links">
        <a href="#privacy">Privacy Policy</a>
        <a href="#terms">Terms of Service</a>
        <a href="#help">Help Center</a>
      </footer>
    </main>
  );
};

export default Home;
