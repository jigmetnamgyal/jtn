import { sample } from "./config.ts";
import { sampleIdeas } from "./sample.ts";

export type Idea = { idea: string; why: string; dropped?: boolean };

/** Add yours here, for example { idea: "…", why: "Waiting for its day." } */
const mine: Idea[] = [];

export const ideas: Idea[] = sample ? sampleIdeas : mine;
