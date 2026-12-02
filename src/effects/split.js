// Découpe un texte en mots/lettres pour les animer (alternative gratuite à SplitText)
export function splitChars(el) {
  if (!el) return [];
  const words = el.textContent.trim().split(/\s+/);
  el.setAttribute('aria-label', el.textContent.trim());
  el.innerHTML = words
    .map((w) => `<span class="word" aria-hidden="true">${[...w].map((c) => `<span class="char">${c}</span>`).join('')}</span>`)
    .join(' ');
  return el.querySelectorAll('.char');
}

export function splitWords(el) {
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
  return el.querySelectorAll('.w');
}
