import { TagName } from "./types.ts";

export const createTagWrapper = (name: TagName, content: string) =>
  `<${name}>${content}</${name}>`;
