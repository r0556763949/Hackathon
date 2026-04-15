const { sendPromptAndQaFromEnv } = require("./openaiService");
const { calculateFinalScore } = require("./scoreService");
const fs = require("fs/promises");
const path = require("path");

function parseJsonResponse(response) {
  if (typeof response !== "string") {
    return response;
  }

  const trimmed = response.trim();
  try {
    return JSON.parse(trimmed);
  } catch (error) {
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error("Unable to parse AI response as JSON.");
  }
}

function buildRawAnswersMap(answers) {
  if (!Array.isArray(answers)) {
    return {};
  }
  return answers.reduce((acc, answer, index) => {
    acc[`q${index + 1}`] = answer;
    return acc;
  }, {});
}

function buildScoreArrays(analysis) {
  const technical = analysis.technical || {};
  const scores = analysis.scores || {};
  const experienceLevel = Number(analysis.experienceLevel ?? 0);

  const scoreValues = [
    scores.motivation ?? 0,
    scores.verbalAbility ?? 0,
    scores.peopleSkills ?? 0,
    scores.salesOrientation ?? 0,
    scores.targetOrientation ?? 0
  ];

  const weightValues = [30, 20, 20, 15, 15]
  return { scoreValues, weightValues };
}

async function createConversationEntity(candidateId, answers) {
  if (!candidateId) {
    throw new Error("candidateId is required.");
  }

  // Read questions from QA_FILE_PATH in env
  const qaFilePath = process.env.QA_FILE_PATH || "./questions-answers.json";
  const resolvedPath = path.isAbsolute(qaFilePath) ? qaFilePath : path.join(__dirname, qaFilePath);
  const qaContent = await fs.readFile(resolvedPath, "utf8");
  const qaData = JSON.parse(qaContent);
  
  // Extract questions from the QA data
  let questions = [];
  if (Array.isArray(qaData)) {
    questions = qaData.map(item => item.question || item);
  } else if (qaData.questions) {
    questions = qaData.questions;
  }

  const aiResult = await sendPromptAndQaFromEnv(answers, questions);
  const analysis = parseJsonResponse(aiResult);

  // Check if location or availability is 0 - if so, finalScore is 0
  const technical = analysis.technical || {};
  let finalScore = 0;

  if (technical.location === 0 || technical.availability === 0) {
    finalScore = 0;
  } else {
    const { scoreValues, weightValues } = buildScoreArrays(analysis);
    finalScore = calculateFinalScore(scoreValues, weightValues);
  }

  return {
    candidateId,
    Id: `${candidateId}-${Date.now()}`,
    timestamp: new Date().toISOString(),
    technical: analysis.technical || {},
    scores: analysis.scores || {},
    experienceLevel: Number(analysis.experienceLevel ?? 0),
    finalScore,
    recommendedRole: analysis.recommendedRole ?? 0,
    summary: analysis.summary ?? "",
    insights: Array.isArray(analysis.insights) ? analysis.insights : [],
    recommendedQuestions: Array.isArray(analysis.recommendedQuestions) ? analysis.recommendedQuestions : [],
    rawAnswers: buildRawAnswersMap(answers),
  };
}

module.exports = {
  createConversationEntity,
};
