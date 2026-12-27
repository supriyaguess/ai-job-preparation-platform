import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

export async function generateInterviewReport(formData) {
  const response = await api.post("/api/interview", formData);
  return response.data;
}

export async function getInterviewReport(interviewId) {
  const response = await api.get(`/api/interview/${interviewId}`);
  return response.data.interviewReport;
}

export async function getAllInterviewReports() {
  const response = await api.get("/api/interview");
  return response.data.interviewReports;
}

export async function downloadAtsResume(interviewId) {
  const response = await api.get(`/api/interview/${interviewId}/resume`, {
    responseType: "blob",
  });
  return response.data;
}