const { GoogleGenAI } = require("@google/genai");
const { z } = require("zod");
const { zodToJsonSchema } = require("zod-to-json-schema");

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GENAI_API_KEY,
});

// 1. Define interview report schema

const interviewReportSchema = z.object({
  matchScore: z
    .object({
      score: z
        .number()
        .min(0)
        .max(100)
        .describe("Overall resume and job description match percentage"),

      matchedSkills: z
        .array(z.string())
        .describe("Skills matching the job requirements"),

      missingSkills: z
        .array(z.string())
        .describe("Required skills not demonstrated in the resume"),

      summary: z
        .string()
        .describe("Explanation of why the candidate received this score"),
    })
    .describe("Overall candidate suitability and job match analysis"),
  technicalQuestions: z
    .array(
      z.object({
        question: z
          .string()
          .describe("Technical question that can be asked in the interview"),
        intention: z
          .string()
          .describe("Interviewer's intention behind asking this question"),
        answer: z
          .string()
          .describe(
            "How the candidate should answer, including important points and approach",
          ),
      }),
    )
    .describe(
      "Technical interview questions with intentions and suggested answers",
    ),

  behavioralQuestions: z
    .array(
      z.object({
        question: z
          .string()
          .describe("Behavioral question that can be asked in the interview"),
        intention: z
          .string()
          .describe("What the interviewer wants to evaluate"),
        answer: z
          .string()
          .describe("How the candidate should answer using relevant examples"),
      }),
    )
    .describe(
      "Behavioral interview questions with intentions and suggested answers",
    ),

  skillGaps: z
    .array(
      z.object({
        skill: z
          .string()
          .describe("Skill the candidate is lacking or has not demonstrated"),
        severity: z
          .enum(["low", "medium", "high"])
          .describe("Severity of the skill gap"),
      }),
    )
    .describe(
      "Skill gaps identified by comparing the resume with job requirements",
    ),

  preparationPlan: z
    .array(
      z.object({
        day: z
          .number()
          .describe("Day number in the preparation plan, starting from 1"),
        focus: z.string().describe("Main focus of this preparation day"),
        tasks: z
          .array(z.string())
          .describe("Tasks the candidate should complete on this day"),
      }),
    )
    .describe("A day-wise interview preparation plan"),
});

// 2. Generate interview report
async function generateInterviewReport({
  resume,
  selfDescription,
  jobDescription,
}) {
  try {
    const prompt = `
You are an experienced technical interviewer and career coach.

Your task is to analyze the candidate's resume, self-description
and target job description.

CANDIDATE RESUME:
${resume}

CANDIDATE SELF DESCRIPTION:
${selfDescription}

JOB DESCRIPTION:
${jobDescription}


INSTRUCTIONS:

1. TECHNICAL QUESTIONS:
Generate 10 relevant technical interview questions based on
the candidate's experience and job requirements.

For each question provide:
- The interview question.
- The interviewer's intention.
- A detailed suggested answer.

2. BEHAVIORAL QUESTIONS:
Generate 5 behavioral interview questions.

For each question provide:
- The interview question.
- The interviewer's intention.
- A suggested answer approach using the STAR method.

3. SKILL GAPS:
Compare the candidate's skills against the job requirements.

Identify:
- Missing technical skills.
- Skills mentioned in the job description but not demonstrated
  in the resume.
- Severity: low, medium or high.

Do not assume a skill is missing merely because it is not listed.
Distinguish between missing evidence and confirmed lack of skill.

4. PREPARATION PLAN:
Create a practical 7-day interview preparation plan.

For each day include:
- Day number.
- Main focus.
- Specific preparation tasks.

IMPORTANT:
- Personalize the report using the candidate's actual experience.
- Prioritize skills required by the job description.
- Do not invent work experience or achievements.
- Make answers practical and interview-ready.
- Return only structured JSON matching the provided schema.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",

      contents: prompt,

      config: {
        responseMimeType: "application/json",
        responseJsonSchema: zodToJsonSchema(interviewReportSchema),
      },
    });

    // 3. Parse Gemini response
    const result = JSON.parse(response.text);

    // 4. Validate generated response using Zod
    const validatedReport = interviewReportSchema.parse(result);

    console.log("Interview report generated successfully!");

    return validatedReport;
  } catch (error) {
    console.error("Interview Report Generation Error:", error);

    throw error;
  }
}

// 5. Export function
module.exports = generateInterviewReport;
