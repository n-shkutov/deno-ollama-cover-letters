import z from "zod";

export const CriticSchema = z.object({
  problems: z.array(z.object({
    category: z.enum([
      "factual_inconsistency",
      "cliche",
      "overly_complex_sentence",
    ]).describe("Type of problem found in the draft"),
    description: z.string().describe("Short explanation of the problem"),
    draftQuote: z.string().nullable().describe(
      "Exact quote from <draft>. Only for factual_inconsistency, otherwise null",
    ),
    sourceQuote: z.string().nullable().describe(
      "Exact quote from <company_info>, <cv>, or <task> that contradicts draftQuote. Only for factual_inconsistency, otherwise null",
    ),
  })),
});

export const FileNameSchema = z.object({
  name: z.string().describe(
    "A descriptive yet short file name derived from the context",
  ),
});
