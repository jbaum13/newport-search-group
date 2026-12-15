// The smaller copies of the agent portraits (see scripts/agent-portraits.mjs).
const PORTRAIT_WIDTHS = [360, 720];
const portraitVariant = (file, width) => `portraits/${file.replace(/\.[a-z]+$/i, "")}-${width}.webp`;
module.exports = { PORTRAIT_WIDTHS, portraitVariant };
