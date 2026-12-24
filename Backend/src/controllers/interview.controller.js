const pdfParse = require("pdf-parse")
const generateInterviewReport = require("../services/ai.service")
const interviewReportModel = require("../models/interviewReport.model")

async function generateInterViewReportController(req,res) {

    const resumeContent = pdfParse(req.file.buffer)
    const {selfDescription , jobDescription } = req.body 
    
    const interViewReportByAi = await generateInterviewReport({
        resume: resumeContent,
        selfDescription,
        jobDescription
    })

    const interviewReport = await interviewReportModel.create({
        user: req.user.id,
        resume: resumeContent,
        selfDescrption,
        jobDescription ,
        ...interViewReportByAi
    })
    res.status(201).json({
        message: "Interview report generated succesfully", 
        interViewReportByAi
    })
}

module.exports = {generateInterViewReportController}