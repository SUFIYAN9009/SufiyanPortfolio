import { retrievePortfolioContext } from "./rag.js";

const questions = [
  "Tell me about ALFA Lithium Batteries.",
  "Tell me about ClientFlow.",
  "Tell me about NutriAI.",
  "Which projects has Sufiyan developed?",
];

for (const question of questions) {
  console.log("\n====================================");
  console.log("QUESTION:", question);

  try {
    const results = await retrievePortfolioContext(question);

    if (!results.length) {
      console.log("NO RESULTS FOUND");
      continue;
    }

    results.forEach((result, index) => {
      console.log(`\nResult ${index + 1}`);
      console.log("Title:", result.title);
      console.log("Source:", result.source);
      console.log("Score:", result.score);
      console.log("Cosine:", result.cosineSimilarity);
      console.log("Keyword:", result.keywordScore);
      console.log("Content:", result.content);
    });
  } catch (error) {
    console.error("TEST ERROR:", error);
  }
}
