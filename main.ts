console.log("Script started...");

import ollama from "ollama";

import { MODEL, NUM_CTX } from "./src/const.ts";
import { createTagWrapper } from "./src/utils.ts";

import { parseArgs } from "@std/cli/parse-args";
import { CriticSchema } from "./src/schema.ts";
import {
  COMPANY_INFO_PROMPT,
  CV_PROMPT,
  SYSTEM,
  SYSTEM_PROMPT_CRITIC,
  SYSTEM_PROMPT_EDITOR,
  TASK_PROMPT,
} from "./src/files.ts";

const { debug } = parseArgs(Deno.args, {
  boolean: ["debug"],
  default: { debug: false },
});

console.log("All files loaded.");
console.log("Waiting for generation: DRAFT...");

const draftResp = await ollama.chat({
  model: MODEL,
  think: "high",
  keep_alive: "10m",
  options: {
    num_ctx: NUM_CTX,
  },
  messages: [
    { role: "system", content: SYSTEM },
    { role: "user", content: COMPANY_INFO_PROMPT },
    { role: "user", content: CV_PROMPT },
    { role: "user", content: TASK_PROMPT },
  ],
});

const draft = draftResp.message.content.trim();

console.log("DRAFT generated.");

debug && await Deno.writeTextFile("./output/DRAFT.md", draft);

console.log("Waiting for critique...");

const draftPrompt = createTagWrapper("draft", draft);

const criticResp = await ollama.chat({
  model: MODEL,
  think: "low",
  keep_alive: "10m",
  options: {
    num_ctx: NUM_CTX,
    temperature: 0.2,
  },
  messages: [
    { role: "system", content: SYSTEM_PROMPT_CRITIC },
    { role: "user", content: COMPANY_INFO_PROMPT },
    { role: "user", content: CV_PROMPT },
    { role: "user", content: draftPrompt },
  ],
  format: CriticSchema.toJSONSchema(),
});

const criticRespJson = CriticSchema.parse(
  JSON.parse(criticResp.message.content),
);

console.log("Critique finished.");

let finalVariant: string;

if (criticRespJson.problems.length) {
  debug && await Deno.writeTextFile(
    "./output/problems.json",
    JSON.stringify(criticRespJson.problems),
  );

  const PROBLEMS_PROMPT = createTagWrapper(
    "problems",
    criticResp.message.content,
  );

  const finalResp = await ollama.chat({
    model: MODEL,
    think: "low",
    keep_alive: 0,
    options: {
      num_ctx: NUM_CTX,
      temperature: 0.2,
    },
    messages: [
      { role: "system", content: SYSTEM_PROMPT_EDITOR },
      { role: "user", content: draftPrompt },
      {
        role: "user",
        content: PROBLEMS_PROMPT,
      },
    ],
  });

  finalVariant = finalResp.message.content.trim();
} else {
  // model offloading
  await ollama.chat({
    model: MODEL,
    think: "low",
    keep_alive: 0,
    messages: [],
  });

  finalVariant = draft;
}

console.log("Check /output folder");

await Deno.mkdir("./output", { recursive: true });
await Deno.writeTextFile("./output/RESULT.md", finalVariant);

console.log("Good luck! <3");
