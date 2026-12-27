const pdfParse = require("pdf-parse");
const generateInterviewReport = require("../services/ai.service");
const generateAtsResume = require("../services/atsResume-ai.service");
const generateAtsResumePdf = require("../services/atsResume-pdf.service");
const interviewReportModel = require("../models/interviewReport.model");

async function generateInterViewReportController(req, res) {
  try {
    const { selfDescription = "", jobDescription } = req.body;

    // Validate required fields
    if ((!req.file && !selfDescription.trim()) || !jobDescription?.trim()) {
      return res.status(400).json({
        message: "A resume or self-description and a job description are required",
      });
    }

    let resumeText = "";
    if (req.file) {
      const resumeContent = await new pdfParse.PDFParse(
        Uint8Array.from(req.file.buffer)
      ).getText();
      resumeText = resumeContent.text;
    }

    // Generate report using AI
    const interViewReportByAi = await generateInterviewReport({
      resume: resumeText,
      selfDescription,
      jobDescription,
    });

    // Save report to MongoDB
    const interviewReport = await interviewReportModel.create({
      user: req.user.id,
      resume: resumeText,
      selfDescription,
      jobDescription,
      ...interViewReportByAi,
    });

    return res.status(201).json({
      message: "Interview report generated successfully",
      interviewReport,
    });

  } catch (error) {
    console.error("Generate Interview Report Error:", error);

    return res.status(500).json({
      message: "Failed to generate interview report",
      error: error.message,
    });
  }
}

async function getInterViewReportController(req, res) {
  try {
    const interviewReport = await interviewReportModel.findOne({
      _id: req.params.interviewId,
      user: req.user.id,
    });

    if (!interviewReport) {
      return res.status(404).json({
        message: "Interview report not found",
      });
    }

    return res.status(200).json({
      interviewReport,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Invalid interview report",
    });
  }
}

async function getAllInterViewReportController(req,res) {
  try {
    const interviewReports = await interviewReportModel
      .find({ user: req.user.id })
      .select("title matchScore createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({ interviewReports });
  } catch (error) {
    console.error("Get Interview Reports Error:", error);

    return res.status(500).json({
      message: "Failed to fetch interview reports",
    });
  }
}

async function generateAtsResumePdfController(req, res) {
  try {
    const interviewReport = await interviewReportModel.findOne({
      _id: req.params.interviewId,
      user: req.user.id,
    });

    if (!interviewReport) {
      return res.status(404).json({
        message: "Interview report not found",
      });
    }

    const resume = await generateAtsResume({
      resume: interviewReport.resume,
      selfDescription: interviewReport.selfDescription,
      jobDescription: interviewReport.jobDescription,
    });
    const pdf = await generateAtsResumePdf(resume);
    const filename = (interviewReport.title || "ats-resume")
      .replace(/[^a-z0-9-_]+/gi, "-")
      .replace(/^-|-$/g, "") || "ats-resume";

    return res
      .status(200)
      .type("application/pdf")
      .set("Content-Disposition", `attachment; filename="${filename}.pdf"`)
      .send(pdf);
  } catch (error) {
  console.error("Generate ATS Resume PDF Error:", error.message);
  console.error(error.stack);

  return res.status(500).json({
    message: "Failed to generate ATS resume PDF",
    error: error.message,
  });
}
}

module.exports = {
  generateInterViewReportController,
  getInterViewReportController,
  getAllInterViewReportController,
  generateAtsResumePdfController,
};
