export type Analysis = {
  metrics: {
    charCount: number;
    wordCount: number;
    sentenceCount: number;
    hashtags: number;
    mentions: number;
    links: number;
    emojis: number;
    readingTimeMin: number;
  };
  suggestions: string[];
};

const emojiRegex = /[\p{Emoji_Presentation}\p{Extended_Pictographic}]/u;
const linkRegex = /(https?:\/\/|www\.)\S+/gi;

export function analyzeText(text: string): Analysis {
  const words = (text.match(/\b\w+\b/g) || []).length;
  const sentences = (text.match(/[.!?]+\s|\n/g) || []).length || (words ? 1 : 0);
  const hashtags = (text.match(/(^|\s)#\w+/g) || []).length;
  const mentions = (text.match(/(^|\s)@\w+/g) || []).length;
  const links = (text.match(linkRegex) || []).length;
  const emojis = Array.from(text).filter((ch) => emojiRegex.test(ch)).length;
  const chars = text.length;
  const readingTimeMin = Math.max(1, Math.round(words / 180));

  const suggestions: string[] = [];
  if (words < 8) suggestions.push("Add a bit more context so readers instantly understand the point.");
  if (hashtags === 0) suggestions.push("Include 1–3 relevant hashtags to improve discovery.");
  if (mentions === 0) suggestions.push("Tag a relevant person or brand to spark replies.");
  if (links > 1) suggestions.push("Keep only one link—multiple links reduce clicks.");
  if (emojis === 0) suggestions.push("Add 1 emoji for warmth; avoid overusing them.");
  if (!/[?!.]/.test(text.trim())) suggestions.push("End with a question or clear call-to-action.");
  if (chars > 2200) suggestions.push("Consider trimming long posts; keep it scannable.");
  if (/\n{3,}/.test(text)) suggestions.push("Remove excessive blank lines for better readability.");

  return {
    metrics: {
      charCount: chars,
      wordCount: words,
      sentenceCount: sentences,
      hashtags,
      mentions,
      links,
      emojis,
      readingTimeMin
    },
    suggestions: suggestions.length ? suggestions : ["Looks good! Consider testing multiple variants to see what performs best."]
  };
}