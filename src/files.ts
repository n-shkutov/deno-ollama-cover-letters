import { createTagWrapper } from "./utils.ts";

const CV = await Deno.readTextFile("./settings/CV.md");
const TASK = await Deno.readTextFile("./settings/TASK.md");
const COMPANY = await Deno.readTextFile("./settings/COMPANY.md");

export const SYSTEM = await Deno.readTextFile("./settings/SYSTEM.md");
export const SYSTEM_PROMPT_CRITIC = await Deno.readTextFile(
  "./settings/CRITIC.md",
);
export const SYSTEM_PROMPT_EDITOR = await Deno.readTextFile(
  "./settings/EDITOR.md",
);

export const COMPANY_INFO_PROMPT = createTagWrapper("company_info", COMPANY);
export const CV_PROMPT = createTagWrapper("cv", CV);
export const TASK_PROMPT = createTagWrapper("task", TASK);
