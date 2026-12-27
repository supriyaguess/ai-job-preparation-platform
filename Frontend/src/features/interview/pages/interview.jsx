import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { useInterview } from "../hooks/useInterview";
import "../style/interview.scss";

const Interview = () => {
  const { interviewId } = useParams();
  const { currentReport, loadReport, downloadResume } = useInterview();
  const report = currentReport?._id === interviewId ? currentReport : null;
  const [activeSection, setActiveSection] = useState("technical");
  const [openQuestion, setOpenQuestion] = useState(0);
  const [reportLoad, setReportLoad] = useState({ id: null, error: "" });
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState("");

  const loading = reportLoad.id !== interviewId;
  const error = loading ? "" : reportLoad.error;

  useEffect(() => {
    let active = true;

    loadReport(interviewId)
      .then(() => {
        if (active) setReportLoad({ id: interviewId, error: "" });
      })
      .catch((requestError) => {
        if (active) {
          setReportLoad({
            id: interviewId,
            error: requestError.response?.data?.message || "Unable to load the interview report.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [interviewId, loadReport]);

  const handleResumeDownload = async () => {
    setPdfLoading(true);
    setPdfError("");

    try {
      const pdf = await downloadResume(interviewId);
      const objectUrl = URL.createObjectURL(pdf);
      const link = document.createElement("a");
      const safeTitle = (report?.title || "ats-resume")
        .replace(/[^a-z0-9-_]+/gi, "-")
        .replace(/^-|-$/g, "");

      link.href = objectUrl;
      link.download = `${safeTitle || "ats-resume"}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (requestError) {
      setPdfError(requestError.response?.data?.message || "Unable to generate the resume PDF.");
    } finally {
      setPdfLoading(false);
    }
  };

  if (loading) {
    return <main className="interview-page interview-page--status">Loading your interview strategy...</main>;
  }

  if (error) {
    return <main className="interview-page interview-page--status">{error}</main>;
  }

  const score =
    typeof report?.matchScore === "number"
      ? report.matchScore
      : report?.matchScore?.score ?? 0;
  const skillGaps =
    report?.skillGaps?.length
      ? report.skillGaps
      : (report?.matchScore?.missingSkills || []).map((skill) => ({
          skill,
          severity: "medium",
        }));

  const matchLabel =
    score >= 80 ? "Strong match for this role" :
    score >= 60 ? "Good match for this role" :
    "Moderate match for this role";

  const circumference = 2 * Math.PI * 48;
  const progress = (score / 100) * circumference;
  const technicalQuestions = report?.technicalQuestions || [];
  const behavioralQuestions = report?.behavioralQuestions || [];
  const visibleQuestions =
    activeSection === "technical" ? technicalQuestions : behavioralQuestions;

  return (
    <main className="interview-page">
      <aside className="interview-nav" aria-label="Interview sections">
        <p className="interview-nav__label">Sections</p>
        <button
          className={activeSection === "technical" ? "active" : ""}
          type="button"
          onClick={() => setActiveSection("technical")}
        >
          <span className="nav-icon nav-icon--code" aria-hidden="true">{"<>"}</span>
          Technical Questions
        </button>
        <button
          className={activeSection === "behavioral" ? "active" : ""}
          type="button"
          onClick={() => setActiveSection("behavioral")}
        >
          <span className="nav-icon" aria-hidden="true">&#9633;</span>
          Behavioral Questions
        </button>
        <button
          className={activeSection === "roadmap" ? "active" : ""}
          type="button"
          onClick={() => setActiveSection("roadmap")}
        >
          <span className="nav-icon" aria-hidden="true">&#8599;</span>
          Road Map
        </button>
      </aside>

      <section className="interview-content">
        <header className="report-title">
          <div>
            <p>Interview preparation report</p>
            <h1>{report?.title || "Interview Preparation Plan"}</h1>
            {pdfError && <span className="report-title__error" role="alert">{pdfError}</span>}
          </div>
          <button
            className="resume-download"
            type="button"
            onClick={handleResumeDownload}
            disabled={pdfLoading}
          >
            {pdfLoading ? "Preparing PDF..." : "Download ATS Resume"}
          </button>
        </header>
        {activeSection === "roadmap" ? (
          <div className="roadmap">
            <header className="content-heading">
              <h1>Preparation Road Map</h1>
              <span>7-day plan</span>
            </header>
            <div className="roadmap__timeline">
              {(report?.preparationPlan || []).map((item) => (
                <article className="roadmap-day" key={item.day}>
                  <div className="roadmap-day__line" aria-hidden="true" />
                  <span className="roadmap-day__dot" aria-hidden="true" />
                  <div className="roadmap-day__body">
                    <p><strong>Day {item.day}</strong> {item.focus}</p>
                    <ul>
                      {(item.tasks || []).map((task, index) => (
                        <li key={`${item.day}-${index}`}>{task}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div className="questions">
            <header className="content-heading">
              <h1>{activeSection === "technical" ? "Technical Questions" : "Behavioral Questions"}</h1>
            </header>
            <div className="question-list">
              {visibleQuestions.map((item, index) => (
                <article
                  className={`question-card ${openQuestion === index ? "question-card--open" : ""}`}
                  key={`${item.question}-${index}`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenQuestion(openQuestion === index ? -1 : index)}
                    aria-expanded={openQuestion === index}
                  >
                    <span className="question-number">Q{index + 1}</span>
                    <span className="question-title">{item.question}</span>
                    <span className="question-chevron" aria-hidden="true">⌃</span>
                  </button>
                  {openQuestion === index && (
                    <div className="question-answer">
                      {item.intention && (
                        <section>
                          <h2>Intention</h2>
                          <p>{item.intention}</p>
                        </section>
                      )}
                      {item.answer && (
                        <section>
                          <h2>Model Answer</h2>
                          <p>{item.answer}</p>
                        </section>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      <aside className="interview-insights" aria-label="Interview insights">
        <section className="score-card">
          <p className="score-card__label">Match Score</p>
          <div className="score-ring">
            <svg viewBox="0 0 112 112" aria-label={`${score}% match score`}>
              <circle className="score-ring__track" cx="56" cy="56" r="48" />
              <circle
                className="score-ring__progress"
                cx="56"
                cy="56"
                r="48"
                strokeDasharray={`${progress} ${circumference}`}
              />
            </svg>
            <div>
              <strong>{score}</strong>
              <span>%</span>
            </div>
          </div>
          <p className="score-card__summary">{matchLabel}</p>
        </section>

        <section className="skill-gaps">
          <h2>Skill Gaps</h2>
          {skillGaps.map((gap, index) => (
            <p
              className={`skill-gap skill-gap--${gap.severity || "medium"}`}
              key={`${gap.skill}-${index}`}
            >
              {gap.skill}
            </p>
          ))}
        </section>
      </aside>
    </main>
  );
};

export default Interview;