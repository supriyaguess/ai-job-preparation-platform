
const { GoogleGenAI, Type } = require("@google/genai");
const { z } = require("zod");

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GENAI_API_KEY,
});

// 1. Zod Schema - Validates Gemini response

const interviewReportSchema = z.object({
  title: z.string().min(1),
  matchScore: z.object({
    score: z.number().min(0).max(100),
    matchedSkills: z.array(z.string()),
    missingSkills: z.array(z.string()),
    summary: z.string(),
  }),

  technicalQuestions: z.array(
    z.object({
      question: z.string(),
      intention: z.string(),
      answer: z.string(),
    })
  ).length(10),

  behavioralQuestions: z.array(
    z.object({
      question: z.string(),
      intention: z.string(),
      answer: z.string(),
    })
  ).length(5),

  skillGaps: z.array(
    z.object({
      skill: z.string(),
      severity: z.enum(["low", "medium", "high"]),
    })
  ),

  preparationPlan: z.array(
    z.object({
      day: z.number(),
      focus: z.string(),
      tasks: z.array(z.string()),
    })
  ).length(7),
});

// 2. Gemini Response Schema - Guides JSON generation

const geminiResponseSchema = {
  type: Type.OBJECT,

  properties: {
    title: { type: Type.STRING },
    matchScore: {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.NUMBER },
        matchedSkills: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        missingSkills: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        summary: { type: Type.STRING },
      },
      required: [
        "score",
        "matchedSkills",
        "missingSkills",
        "summary",
      ],
    },

    technicalQuestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          intention: { type: Type.STRING },
          answer: { type: Type.STRING },
        },
        required: ["question", "intention", "answer"],
      },
    },

    behavioralQuestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          intention: { type: Type.STRING },
          answer: { type: Type.STRING },
        },
        required: ["question", "intention", "answer"],
      },
    },

    skillGaps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING },
          severity: {
            type: Type.STRING,
            enum: ["low", "medium", "high"],
          },
        },
        required: ["skill", "severity"],
      },
    },

    preparationPlan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          day: { type: Type.NUMBER },
          focus: { type: Type.STRING },
          tasks: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ["day", "focus", "tasks"],
      },
    },
  },

  required: [
    "title",
    "matchScore",
    "technicalQuestions",
    "behavioralQuestions",
    "skillGaps",
    "preparationPlan",
  ],
};

// 3. Generate Interview Report

async function generateInterviewReport({
  resume,
  selfDescription,
  jobDescription,
}) {
  try {
    const prompt = `
You are an experienced technical interviewer and career coach.

Analyze the following candidate information.

CANDIDATE RESUME:
${resume}

CANDIDATE SELF DESCRIPTION:
${selfDescription}

JOB DESCRIPTION:
${jobDescription}

Generate an interview preparation report with:

1. title:
   - Create a concise, specific title based on the target role in the job description.
   - Keep it under 10 words.

2. matchScore:
   - Score between 0 and 100.
   - Matched skills.
   - Missing skills.
   - Explanation of the score.

3. technicalQuestions:
   - Generate exactly 10 technical questions.
   - Include question, intention, and suggested answer.

4. behavioralQuestions:
   - Generate exactly 5 behavioral questions.
   - Include question, intention, and suggested answer.

5. skillGaps:
   - Identify skills missing from the candidate's profile.
   - Assign severity: low, medium, or high.

6. preparationPlan:
   - Generate exactly 7 days.
   - Include day, focus, and actionable tasks.

IMPORTANT:
- Follow the provided JSON response schema exactly.
- Always include the role-specific report title.
- Do not invent candidate experience or skills.
- Make questions relevant to the job description.
- Provide practical, detailed interview answers.
- Return only valid JSON.
`;

    // 4. Call Gemini API

    let response;

for (let attempt = 1; attempt <= 3; attempt++) {
  try {
    console.log(`Gemini API attempt: ${attempt}`);

    response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: geminiResponseSchema,
      },
    });

    break;

  } catch (error) {
    const isTemporaryError =
      error.message?.includes("503") ||
      error.message?.includes("UNAVAILABLE");

    if (!isTemporaryError || attempt === 3) {
      throw error;
    }

    const delay = attempt * 3000;

    console.log(`Retrying in ${delay / 1000} seconds...`);

    await new Promise(resolve => setTimeout(resolve, delay));
  }
}

    // 5. Extract Gemini response

    const rawResponse = response.text;

    console.log("RAW GEMINI RESPONSE:", rawResponse);

    if (!rawResponse) {
      throw new Error("Gemini returned an empty response");
    }

    // 6. Parse JSON

    const result = JSON.parse(rawResponse);

    console.log("PARSED GEMINI RESPONSE:", result);

    // 7. Validate using Zod

    const validatedReport = interviewReportSchema.parse(result);

    console.log("Interview report generated successfully!");

    return validatedReport;

  } catch (error) {
    console.error("Interview Report Generation Error:", error);
    throw error;
  }
}

// 8. Export function

module.exports = generateInterviewReport;
