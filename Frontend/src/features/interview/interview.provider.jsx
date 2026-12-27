import { useCallback, useContext, useEffect, useState } from "react";
import { AuthContext } from "../auth/auth.context";
import { InterviewContext } from "./interview.context";
import {
  generateInterviewReport as requestReport,
  downloadAtsResume as requestResumeDownload,
  getAllInterviewReports,
  getInterviewReport,
} from "./services/interview.api";

export const InterviewProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const userId = user?._id || user?.id || null;
  const [reports, setReports] = useState([]);
  const [reportsOwnerId, setReportsOwnerId] = useState(null);
  const [currentReport, setCurrentReport] = useState(null);
  const [currentReportOwnerId, setCurrentReportOwnerId] = useState(null);
  const [refreshingReports, setRefreshingReports] = useState(false);
  const [reportsErrorState, setReportsErrorState] = useState(null);

  const refreshReports = useCallback(async () => {
    if (!userId) {
      return [];
    }

    setRefreshingReports(true);
    setReportsErrorState(null);
    try {
      const reportList = await getAllInterviewReports();
      setReports(reportList);
      setReportsOwnerId(userId);
      return reportList;
    } catch (error) {
      setReportsErrorState({
        userId,
        message: error.response?.data?.message || "Unable to load recent reports.",
      });
      throw error;
    } finally {
      setRefreshingReports(false);
    }
  }, [userId]);

  useEffect(() => {
    let active = true;

    if (!userId) return () => {
      active = false;
    };

    getAllInterviewReports()
      .then((reportList) => {
        if (active) {
          setReports(reportList);
          setReportsOwnerId(userId);
          setReportsErrorState(null);
        }
      })
      .catch((error) => {
        if (active) {
          setReportsErrorState({
            userId,
            message: error.response?.data?.message || "Unable to load recent reports.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const generateReport = useCallback(async (formData) => {
    const data = await requestReport(formData);
    const { interviewReport } = data;
    setCurrentReport(interviewReport);
    setCurrentReportOwnerId(userId);
    setReportsOwnerId(userId);
    setReports((currentReports) => [
      interviewReport,
      ...currentReports.filter((item) => item._id !== interviewReport._id),
    ]);
    return data;
  }, [userId]);

  const loadReport = useCallback(async (interviewId) => {
    const report = await getInterviewReport(interviewId);
    setCurrentReport(report);
    setCurrentReportOwnerId(userId);
    return report;
  }, [userId]);

  const downloadResume = useCallback((interviewId) => {
    return requestResumeDownload(interviewId);
  }, []);

  const isCurrentUserReport = userId && currentReportOwnerId === userId;
  const isCurrentUserReportList = userId && reportsOwnerId === userId;
  const reportsLoading =
    Boolean(userId) &&
    (refreshingReports ||
      (!isCurrentUserReportList && reportsErrorState?.userId !== userId));

  return (
    <InterviewContext.Provider
      value={{
        reports: isCurrentUserReportList ? reports : [],
        currentReport: isCurrentUserReport ? currentReport : null,
        reportsLoading,
        reportsError:
          reportsErrorState?.userId === userId ? reportsErrorState.message : "",
        refreshReports,
        generateReport,
        loadReport,
        downloadResume,
      }}
    >
      {children}
    </InterviewContext.Provider>
  );
};
