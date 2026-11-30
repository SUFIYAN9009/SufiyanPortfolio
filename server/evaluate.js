
import { retrievePortfolioContext } from "../src/ai/rag.js";

const testCases = [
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
  question: "What is Sufiyan's monthly salary?",
  expected: [],
},
{
  question: "Which cloud certifications does Sufiyan hold?",
  expected: [],
},
{
  question: "Which company hired Sufiyan as a senior software engineer?",
  expected: [],
},
{
  question: "What is Sufiyan's university GPA?",
  expected: [],
},
];

let passed = 0;
let failed = 0;

console.log("\nSufiyan Portfolio RAG Evaluation\n");
console.log("-----------------------------------");

for (const test of testCases) {
  try {
    const results = await retrievePortfolioContext(test.question);

    const retrievedIds = results.map((item) => item.id);
    console.log(
  "Scores:",
  results.map((item) => ({
    id: item.id,
    score: Number(item.score.toFixed(4)),
  }))
);

    const matched =
  test.expected.length === 0
    ? retrievedIds.length === 0
    : test.expected.some((id) => retrievedIds.includes(id));

    if (matched) {
      passed++;
    } else {
      failed++;
    }

    console.log(`Question: ${test.question}`);
    console.log(`Expected: ${test.expected.join(", ")}`);
    console.log(`Retrieved: ${retrievedIds.join(", ") || "None"}`);
    console.log(`Status: ${matched ? "PASS" : "FAIL"}`);
  } catch (error) {
    failed++;

    console.log(`Question: ${test.question}`);
    console.log(`Status: ERROR`);
    console.log(`Error: ${error.message}`);
  }

  console.log("-----------------------------------");
}

const total = testCases.length;
const accuracy = ((passed / total) * 100).toFixed(1);

console.log("\nFinal Evaluation");
console.log("-----------------------------------");
console.log(`Total tests: ${total}`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);
console.log(`Expected-source hit rate: ${accuracy}%`);
