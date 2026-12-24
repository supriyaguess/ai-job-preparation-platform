const mongoose = require('mongoose')
const { required } = require('zod/mini')

/**
 * - job description schema
 * - resume text
 * - self decription
 * 
 * -matchScore : Number
 * 
 * -Technical questions :
 *       [{
 *         question : "",
 *         intension: "",
 *         answer: ""
 *         }
 * ]
 *-Behavioral questions :
 *       [{
 *         question : "",
 *         intension: "",
 *         answer: ""
 *         }
 * ]
 *-Skill gaps :[{
 *         skill : "",
 *         serverity: {
 *            type: String,
 *            enum : ["low", "meduim", "high"]
 * }
 * }]
 * -preparation plan :[{
 *          day: Number,
 *          focus: String,
 *          tasks:[String]
 * }]
 * 
 */

const technicalQuestionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: [ true, "Technical question is required"]
    },
    intension: {
        type: String,
        required: [ true, "Intension is required"]
    },
    answer: {
        type: String,
        required: [ true, "Answer is required"]
    }
}, {
    _id: false
})

const BehavorialQuestionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: [ true, "Technical question is required"]
    },
    intension: {
        type: String,
        required: [ true, "Intension is required"]
    },
    answer: {
        type: String,
        required: [ true, "Answer is required"]
    }
}, {
    _id: false
})

const skillGapSchema = new mongoose.Schema({
    skill: {
        type: String,
        required: [ true, "Skill is required" ]
    },
    Severity: {
        type: String,
        enum: [ "low", "medium", "high"],
        required: [ true, "Serverity is required " ]
    }
})

const preparationPlanSchema = new mongoose.Scehma ({
    day: {
        type: Number,
        required: [ true, "Day is required" ]
    },
    focus: [{
        type: String,
        required: [ true, "Task is required"]
    }]
})

const interviewReportSchema = new mongoose.Schema({
    jobDescription: {
        type: String,
        required: [true, "Job description is required"]
    },
    resume: {
        type: String,
    },
    selfDescrption: {
        type: String,
    },
    matchScore: {
        type: Number,
        min: 0,
        max: 100,
    },
    technicalQuestions: [technicalQuestionSchema],
    BehavorialQuestion: [BehavorialQuestionSchema],
    skillGaps: [skillGapSchema],
    preparationPlan: [preparationPlanSchema],
    user: {
        type:mongoose.Scehma.Types.ObjectId,
        ref:"users"
    }
}, {
    timestamps: true
})

const interviewReportModel = mongoose.model("interviewReport", interviewReportSchema);

module.exports = interviewReportModel;