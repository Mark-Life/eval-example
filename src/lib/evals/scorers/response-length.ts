const PERFECT_SCORE = 1.0;
const FAIL_SCORE = 0.0;

const MIN_WORD_COUNT = 200; // Minimum words for a lengthy response
const WORD_SPLIT_REGEX = /\s+/;

export const responseLengthScorer = (response: string) => {
  const charLength = response.length;
  const wordCount = response
    .trim()
    .split(WORD_SPLIT_REGEX)
    .filter(Boolean).length;

  const meetsWordThreshold = wordCount >= MIN_WORD_COUNT;

  const score = meetsWordThreshold ? PERFECT_SCORE : FAIL_SCORE;

  return {
    name: "Response Length",
    description: meetsWordThreshold
      ? `Response is lengthy (${charLength} chars, ${wordCount} words)`
      : `Response is too short (${charLength} chars, ${wordCount} words). Minimum: ${MIN_WORD_COUNT} words`,
    score,
    metadata: {
      charLength,
      wordCount,
      meetsWordThreshold,
      isSubstantial: meetsWordThreshold,
      minWordCount: MIN_WORD_COUNT,
    },
  };
};
