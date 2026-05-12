const escapeRegex = (str) =>{
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const containsWholeWord = (text, word)=> {
    if (!text || !word) return false;
    const escapedWord = escapeRegex(word.trim().toLowerCase());
    const regex = new RegExp(`\\b${escapedWord}\\b`, "i");
    return regex.test(text.toLowerCase());
}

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