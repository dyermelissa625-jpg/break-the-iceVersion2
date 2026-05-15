const escapeRegex = (str) =>{
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const containsWholeWord = (text, word) => {
  if (!text || !word) return false;

  const cleanText = text.toLowerCase();
  const cleanWord = word.toLowerCase().trim();

  const regex = new RegExp(
    `\\b${escapeRegex(cleanWord)}\\b`,
    'i'
  );

  return regex.test(cleanText);
};

const normalizeTitle = (title) => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\b(the|a|an)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const titlesMatch = (a, b) => {
  return normalizeTitle(a) === normalizeTitle(b);
}

module.exports = {
  containsWholeWord,
  normalizeTitle,
  titlesMatch,
};