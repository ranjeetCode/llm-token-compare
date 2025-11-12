import fs = require("fs");
const { OpenAI } = require("openai");
import dotenv = require("dotenv");

dotenv.config();

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

async function testPrompt(data: string, formatType: string) {
  const systemPrompt =
    "You are a helpful assistant. Summarize how many users belong to each role.";

  console.log(`\n🔹 Sending ${formatType.toUpperCase()} data to LLM...\n`);

  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: data },
    ],
  });

  const usage = completion.usage;
  console.log(` Tokens used (${formatType}):`, usage);
  console.log(`\n Response:\n${completion.choices[0].message.content}`);
  return usage;
}

async function runComparison() {
  const jsonData = fs.readFileSync("./data/users.json", "utf-8");
  const toonData = fs.readFileSync("./data/users.toon", "utf-8");

  const jsonUsage = await testPrompt(jsonData, "json");
  const toonUsage = await testPrompt(toonData, "toon");

  console.log("\n==================== TOKEN COMPARISON ====================");
  console.log(`JSON tokens: ${jsonUsage?.total_tokens}`);
  console.log(`TOON tokens: ${toonUsage?.total_tokens}`);
  const diff =
    (jsonUsage?.total_tokens ?? 0) - (toonUsage?.total_tokens ?? 0);
  console.log(`🔻 Token Savings with TOON: ${diff} tokens`);
}

runComparison().catch(console.error);
