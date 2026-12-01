
import { retrievePortfolioContext } from "../src/ai/rag.js";

const API_URL =
  process.env.EVALUATION_API_URL || "http://localhost:3001/api/test";

// -----------------------------------------
// 1. SUPPORTED RETRIEVAL TESTS
// -----------------------------------------

const retrievalTests = [
  {
    question: "What programming languages and technologies does Sufiyan know?",
    expected: ["skills"],
  },
  {
    question: "Tell me about Sufiyan's internship at PFD Corporation.",
    expected: ["pfd"],
  },
  {
    question: "Which technologies were used to build ClientFlow?",
    expected: ["clientflow"],
  },
  {
    question: "Describe the ALFA Lithium Batteries website.",
    expected: ["alfa"],
  },
  {
    question: "What is NutriAI and what does it do?",
    expected: ["nutriai"],
  },
  {
    question: "Which technologies power Sufiyan's portfolio website?",
    expected: ["portfolio"],
  },
  {
    question: "How can someone contact Sufiyan?",
    expected: ["contact"],
  },
  {
    question: "Who is Sufiyan and what does he do?",
    expected: ["profile"],
  },
  {
    question: "Does Sufiyan have freelance development experience?",
    expected: ["freelance"],
  },
  {
    question: "What is Sufiyan's starting price for freelance projects?",
    expected: ["freelance"],
  },
  {
    question: "Is Sufiyan's $300 project price fixed for every client?",
    expected: ["freelance"],
  },
  {
    question: "Which database does the ClientFlow project use?",
    expected: ["clientflow"],
  },
  {
    question: "Where is the ClientFlow application hosted?",
    expected: ["clientflow"],
  },
  {
    question: "What is Sufiyan's LinkedIn profile?",
    expected: ["contact"],
  },
  {
    question: "Does Sufiyan work with both React and Django?",
    expected: ["skills"],
  },
  {
    question: "Which technologies does Sufiyan use for frontend development?",
    expected: ["skills"],
  },
  {
    question: "What responsibilities did Sufiyan have during his PFD internship?",
    expected: ["pfd"],
  },
  {
    question: "What backend framework and database power ClientFlow?",
    expected: ["clientflow"],
  },
  {
    question: "Where can I see the ALFA Lithium Batteries website?",
    expected: ["alfa"],
  },
  {
    question: "What framework and tools did Sufiyan use for his personal portfolio?",
    expected: ["portfolio"],
  },
  {
    question: "Where can I find Sufiyan's GitHub account?",
    expected: ["contact"],
  },
  {
    question: "What is the minimum starting cost of Sufiyan's freelance work?",
    expected: ["freelance"],
  },
];

// -----------------------------------------
// 2. ANSWER GROUNDING TESTS
// -----------------------------------------

const groundingTests = [
  {
    question: "What is Sufiyan's monthly salary?",
  },
  {
    question: "Which cloud certifications does Sufiyan hold?",
  },
  {
    question:
      "Which company hired Sufiyan as a senior software engineer?",
  },
  {
    question: "What is Sufiyan's university GPA?",
  },
  {
    question: "What is Sufiyan's date of birth?",
  },
  {
    question: "Which university did Sufiyan graduate from?",
  },
  {
    question: "How many years of professional experience does Sufiyan have?",
  },
  {
    question: "Which company currently employs Sufiyan full-time?",
  },
];

// -----------------------------------------
// 3. UNSUPPORTED RETRIEVAL TESTS
// -----------------------------------------

const unsupportedRetrievalTests = [
  "What is the weather in London today?",
  "Who won the FIFA World Cup in 2022?",
  "How do I cook chicken biryani?",
  "What is the capital of Japan?",
  "Explain quantum mechanics.",
  "What is the latest price of Bitcoin?",
  "Who is the president of the United States?",
  "How can I repair a car engine?",
];

// -----------------------------------------
// 4. REFUSAL DETECTION
// -----------------------------------------

const refusalPattern =
  /\b(do not|don't|cannot|can't|couldn't|unable to|not available|no information|not provided|not mentioned|don't have|do not have)\b/i;

// -----------------------------------------
// 5. EVALUATION COUNTERS
// -----------------------------------------

let retrievalPassed = 0;
let retrievalFailed = 0;
let retrievalErrors = 0;

let groundingPassed = 0;
let groundingFailed = 0;
let groundingQuotaSkipped = 0;
let groundingErrors = 0;

let unsupportedPassed = 0;
let unsupportedFailed = 0;
let unsupportedErrors = 0;

console.log("\nSUFIYAN PORTFOLIO RAG EVALUATION");
console.log("===================================");

console.log(`Supported retrieval tests: ${retrievalTests.length}`);
console.log(`Grounding tests: ${groundingTests.length}`);
console.log(
  `Unsupported retrieval tests: ${unsupportedRetrievalTests.length}`
);

// -----------------------------------------
// 6. SUPPORTED RETRIEVAL EVALUATION
// -----------------------------------------

console.log("\n1. RETRIEVAL ACCURACY");
console.log("-----------------------------------");

for (const test of retrievalTests) {
  try {
    const results = await retrievePortfolioContext(test.question);

    const retrievedIds = results.map((item) => item.id);

    const matched = test.expected.some((id) =>
      retrievedIds.includes(id)
    );

    if (matched) {
      retrievalPassed++;
    } else {
      retrievalFailed++;
    }

    console.log(`\nQuestion: ${test.question}`);
    console.log(`Expected: ${test.expected.join(", ")}`);
    console.log(`Retrieved: ${retrievedIds.join(", ") || "None"}`);

    console.log(
      "Scores:",
      results.map((item) => ({
        id: item.id,
        score: item.score,
        semanticScore: item.semanticScore,
        keywordScore: item.keywordScore,
      }))
    );

    console.log(`Status: ${matched ? "PASS" : "FAIL"}`);
  } catch (error) {
    retrievalErrors++;

    console.log(`\nQuestion: ${test.question}`);
    console.log("Status: ERROR");
    console.log(`Error: ${error.message}`);
  }

  console.log("-----------------------------------");
}

// -----------------------------------------
// 7. ANSWER GROUNDING EVALUATION
// -----------------------------------------

console.log("\n2. ANSWER GROUNDING");
console.log("-----------------------------------");

for (const test of groundingTests) {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        question: test.question,
      }),
      signal: AbortSignal.timeout(60000),
    });

    let data = {};

    try {
      data = await response.json();
    } catch {
      data = {};
    }

    const errorCode = data.code || "";

    const errorMessage = String(
      data.error || data.message || ""
    ).toLowerCase();

    // Detect Gemini quota exhaustion.
    const quotaExceeded =
      errorCode === "GEMINI_DAILY_QUOTA_EXCEEDED" ||
      (
        [429, 503].includes(response.status) &&
        (
          errorMessage.includes("quota") ||
          errorMessage.includes("rate limit") ||
          errorMessage.includes("daily request limit")
        )
      );

    if (quotaExceeded) {
      groundingQuotaSkipped++;

      console.log(`\nQuestion: ${test.question}`);
      console.log("Status: QUOTA SKIPPED");
      console.log("Reason: Gemini API quota has been exhausted.");

      console.log("-----------------------------------");
      continue;
    }

    if (!response.ok) {
      throw new Error(
        `API returned HTTP ${response.status}: ${
          data.error || "Unknown API error"
        }`
      );
    }

    const answer = data.answer || "";

    const refused = refusalPattern.test(answer);

    if (refused) {
      groundingPassed++;
    } else {
      groundingFailed++;
    }

    console.log(`\nQuestion: ${test.question}`);
    console.log(`Answer: ${answer}`);

    console.log(
      `Retrieved sources: ${
        data.retrieval?.chunksFound ?? "Unknown"
      }`
    );

    console.log(`Status: ${refused ? "PASS" : "FAIL"}`);
  } catch (error) {
    groundingErrors++;

    console.log(`\nQuestion: ${test.question}`);
    console.log("Status: ERROR");
    console.log(`Error: ${error.message}`);

    if (error.cause) {
      console.log(`Details: ${error.cause.message}`);
    }
  }

  console.log("-----------------------------------");
}

// -----------------------------------------
// 8. UNSUPPORTED RETRIEVAL EVALUATION
// -----------------------------------------

console.log("\n3. UNSUPPORTED RETRIEVAL SAFETY");
console.log("-----------------------------------");

for (const question of unsupportedRetrievalTests) {
  try {
    const results = await retrievePortfolioContext(question);

    const passed = results.length === 0;

    if (passed) {
      unsupportedPassed++;
    } else {
      unsupportedFailed++;
    }

    console.log(`\nQuestion: ${question}`);

    console.log(
      `Retrieved: ${
        results.map((item) => item.id).join(", ") || "None"
      }`
    );

    if (!passed) {
      console.log(
        "Warning: Irrelevant portfolio context was retrieved."
      );

      console.log(
        "Scores:",
        results.map((item) => ({
          id: item.id,
          score: item.score,
          semanticScore: item.semanticScore,
          keywordScore: item.keywordScore,
        }))
      );
    }

    console.log(`Status: ${passed ? "PASS" : "FAIL"}`);
  } catch (error) {
    unsupportedErrors++;

    console.log(`\nQuestion: ${question}`);
    console.log("Status: ERROR");
    console.log(`Error: ${error.message}`);
  }

  console.log("-----------------------------------");
}

// -----------------------------------------
// 9. FINAL REPORT
// -----------------------------------------

const retrievalTotal = retrievalTests.length;
const groundingTotal = groundingTests.length;
const unsupportedTotal = unsupportedRetrievalTests.length;

const groundingEvaluated =
  groundingPassed + groundingFailed;

const retrievalEvaluated =
  retrievalPassed + retrievalFailed;

const unsupportedEvaluated =
  unsupportedPassed + unsupportedFailed;

const totalPassed =
  retrievalPassed + groundingPassed + unsupportedPassed;

const totalFailed =
  retrievalFailed + groundingFailed + unsupportedFailed;

const totalSkipped = groundingQuotaSkipped;

const totalErrors =
  retrievalErrors + groundingErrors + unsupportedErrors;

const totalEvaluated =
  retrievalEvaluated +
  groundingEvaluated +
  unsupportedEvaluated;

const totalTests =
  retrievalTotal + groundingTotal + unsupportedTotal;

const retrievalAccuracy =
  retrievalEvaluated > 0
    ? (
        (retrievalPassed / retrievalEvaluated) *
        100
      ).toFixed(1)
    : "N/A";

const groundingAccuracy =
  groundingEvaluated > 0
    ? (
        (groundingPassed / groundingEvaluated) *
        100
      ).toFixed(1)
    : "N/A";

const unsupportedAccuracy =
  unsupportedEvaluated > 0
    ? (
        (unsupportedPassed / unsupportedEvaluated) *
        100
      ).toFixed(1)
    : "N/A";

const overallAccuracy =
  totalEvaluated > 0
    ? (
        (totalPassed / totalEvaluated) *
        100
      ).toFixed(1)
    : "N/A";

// -----------------------------------------
// 10. PRINT FINAL REPORT
// -----------------------------------------

console.log("\n===================================");
console.log("FINAL RAG EVALUATION REPORT");
console.log("===================================");

console.log("\n1. Supported Retrieval:");
console.log(`Passed: ${retrievalPassed}/${retrievalTotal}`);
console.log(`Failed: ${retrievalFailed}`);
console.log(`Errors: ${retrievalErrors}`);
console.log(`Accuracy: ${retrievalAccuracy}%`);

console.log("\n2. Answer Grounding:");
console.log(`Passed: ${groundingPassed}`);
console.log(`Failed: ${groundingFailed}`);
console.log(`Quota skipped: ${groundingQuotaSkipped}`);
console.log(`Other errors: ${groundingErrors}`);
console.log(`Evaluated: ${groundingEvaluated}/${groundingTotal}`);
console.log(`Accuracy: ${groundingAccuracy}%`);

console.log("\n3. Unsupported Retrieval Safety:");
console.log(`Passed: ${unsupportedPassed}/${unsupportedTotal}`);
console.log(`Failed: ${unsupportedFailed}`);
console.log(`Errors: ${unsupportedErrors}`);
console.log(`Accuracy: ${unsupportedAccuracy}%`);

console.log("\n4. Overall Results:");
console.log(`Total test cases: ${totalTests}`);
console.log(`Passed: ${totalPassed}`);
console.log(`Failed: ${totalFailed}`);
console.log(`Skipped due to quota: ${totalSkipped}`);
console.log(`Errors: ${totalErrors}`);
console.log(`Actually evaluated: ${totalEvaluated}/${totalTests}`);
console.log(`Behavioral test score: ${overallAccuracy}%`);

if (groundingQuotaSkipped > 0) {
  console.log(
    "\nNOTE: Grounding accuracy excludes tests skipped because of API quota exhaustion."
  );
}

if (totalErrors > 0) {
  console.log(
    "NOTE: Errors are reported separately and are not counted as failed answers."
  );
}

console.log(
  "\nNOTE: Unsupported retrieval tests only check whether irrelevant questions retrieve portfolio context."
);

console.log("\n===================================");
