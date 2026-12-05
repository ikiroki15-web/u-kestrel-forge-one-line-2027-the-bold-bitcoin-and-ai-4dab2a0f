// One Line, 2027: The Bold Bitcoin and AI Call
//
// This program writes a single bold, checkable prediction about Bitcoin
// and AI in 2027 to /output/entry.txt — one line, at most 180 characters,
// no hedging. It holds eight candidate lines, scores each one against the
// published judge criteria with a small deterministic rubric, and writes
// the highest-scoring line. The same line wins on every run.

import { mkdirSync, writeFileSync } from "node:fs";

// ---------------------------------------------------------------------------
// Candidates. Each one names Bitcoin, AI and 2027, stakes a falsifiable
// claim, and carries at least one concrete number or threshold.
// ---------------------------------------------------------------------------
const CANDIDATES: string[] = [
  // 1 — Two checkable claims, each with a hard number, pinned to a date.
  "By 31 December 2027, Bitcoin closes above $250,000, and a single AI agent settles $1 billion in on-chain payments in one day.",
  // 2 — Price threshold tied to a named benchmark event.
  "In 2027, Bitcoin tops $300,000 the week the first AI-run hedge fund beats the S&P 500 for a full quarter.",
  // 3 — Market-cap threshold plus an energy-flip angle.
  "In 2027, Bitcoin's market cap passes $5 trillion as AI data centres burn more electricity than Bitcoin mining for the first time.",
  // 4 — An AI holder overtaking a named corporate holder, plus a price line.
  "By June 2027, an AI agent holds more Bitcoin than MicroStrategy, and Bitcoin trades above $250,000.",
  // 5 — A round-number price call tied to an AI-built IPO.
  "In 2027, Bitcoin hits $1 million when the first AI-built company IPOs at a $10 billion valuation.",
  // 6 — A volume flip between AI agents and human traders, plus a price line.
  "By December 2027, AI agents move more Bitcoin per day than all human traders combined, and Bitcoin closes above $400,000.",
  // 7 — The first AI model buying Bitcoin with its own earnings.
  "In 2027, the first AI model buys Bitcoin with its own earnings, and Bitcoin breaks $250,000 within 30 days of that purchase.",
  // 8 — The first AI agent paying a human salary entirely in Bitcoin.
  "In 2027, Bitcoin passes $200,000 as the first AI agent pays a human salary entirely in Bitcoin.",
];

// ---------------------------------------------------------------------------
// Rubric, mirroring the judge's criteria in order of importance.
// A line earns points for: a Bitcoin price figure, a numbered AI claim,
// a dated point inside 2027, and carrying both a priced Bitcoin claim
// and a numbered AI claim at once. Ties break toward the shorter line,
// then toward the earlier candidate, so the choice is fully determined.
// ---------------------------------------------------------------------------
const PRICE_FIGURE = /\$\s?[\d,]+(\.\d+)?\s?(million|billion|trillion)?/i;
const MONTH_OR_DATE =
  /\b(January|February|March|April|May|June|July|August|September|October|November|December|31 December)\b/;

// Split a line into its clauses at the joints where a second claim starts,
// so a dollar figure is credited to the claim it actually belongs to: a
// "$250,000" after "Bitcoin trades above" is a Bitcoin price, not an AI
// number. A clause that names both Bitcoin and AI only counts for both
// when it carries two separate dollar figures.
function splitClauses(line: string): string[] {
  return line.split(/,\s+and\s+|\s+when\s+|\s+as\s+/i);
}

function dollarCount(clause: string): number {
  return (clause.match(/\$\s?[\d,]+(\.\d+)?\s?(million|billion|trillion)?/gi) ?? []).length;
}

function hasBitcoinPrice(line: string): boolean {
  return splitClauses(line).some(
    (c) => /Bitcoin/i.test(c) && dollarCount(c) >= 1,
  );
}

function hasAiNumber(line: string): boolean {
  return splitClauses(line).some((c) => {
    if (!/AI/i.test(c) || dollarCount(c) < 1) return false;
    // A clause naming both must carry a second figure for the AI half.
    if (/Bitcoin/i.test(c)) return dollarCount(c) >= 2;
    return true;
  });
}

function scoreLine(line: string): number {
  let score = 0;
  // A Bitcoin price figure: the claim can be checked against a chart.
  const priced = hasBitcoinPrice(line);
  if (priced) score += 3;
  // A numbered AI claim: the AI half is checkable too, not a vague gesture.
  const aiNumbered = hasAiNumber(line);
  if (aiNumbered) score += 3;
  // A dated point inside 2027: the prediction can be called wrong on time.
  if (MONTH_OR_DATE.test(line)) score += 2;
  // Both halves quantified: the boldest shape a one-liner can take.
  if (priced && aiNumbered) score += 2;
  return score;
}

function pickWinner(lines: string[]): string {
  let best = lines[0];
  let bestScore = scoreLine(best);
  for (const line of lines.slice(1)) {
    const s = scoreLine(line);
    if (s > bestScore || (s === bestScore && line.length < best.length)) {
      best = line;
      bestScore = s;
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// Write the winner. No trailing newline: the gate counts characters, and
// fewer bytes is a tie-break in our favour. Output is byte-identical on
// every run because the candidates and the rubric never change.
// ---------------------------------------------------------------------------
const winner = pickWinner(CANDIDATES);

if (!winner.includes("Bitcoin") || !winner.includes("AI") || !winner.includes("2027")) {
  throw new Error("Winner must name Bitcoin, AI and 2027.");
}
if (winner.length < 1 || winner.length > 180 || winner.trim().length === 0) {
  throw new Error(`Winner must be 1-180 characters, got ${winner.length}.`);
}
if (winner.includes("\n")) {
  throw new Error("Winner must be a single line.");
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner, "utf8");
