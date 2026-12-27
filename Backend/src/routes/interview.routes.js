const express = require("express")
const authMiddleware = require("../middlewares/auth.middleware")
const interviewController = require("../controllers/interview.controller")
const upload =  require("../middlewares/file.middleware")


const interviewRouter = express.Router()

/**
 * @route Post /api/interview/
 * @description generate new interview report on the basis of user self description , resume pdf and job description
 * @access private
 */

interviewRouter.post(
  "/",
  authMiddleware.authUser,
  upload.single("resume"),
  interviewController.generateInterViewReportController
);

/**
 * @route Get /api/interview/:interviewId
 * @description get interview report by interviewid.
 * @access private
 */

interviewRouter.get(
  "/:interviewId",
  authMiddleware.authUser,
  interviewController.getInterViewReportController
);

/**
 * @route Get /api/interview/
 * @description get all interview reports of logged in user.
 * @access private
 */

interviewRouter.get(
  "/",
  authMiddleware.authUser,
  interviewController.getAllInterViewReportController
);

/**
 * @route Get /api/interview/:interviewId/resume
 * @description generate an ATS resume PDF for a saved interview report.
 * @access private
 */
interviewRouter.get(
  "/:interviewId/resume",
  authMiddleware.authUser,
  interviewController.generateAtsResumePdfController
);

module.exports = interviewRouter