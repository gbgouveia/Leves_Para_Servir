// Módulo para exibição do Versículo do Dia
import { verses } from '../data/verses-data.js';

export function initDailyVerse() {
  const verseTextEl = document.getElementById('daily-verse-text');
  const verseRefEl = document.getElementById('daily-verse-ref');

  // Verifica se os elementos existem na página atual (principalmente na Home)
  if (!verseTextEl || !verseRefEl) return;

  // Seleciona um versículo aleatório
  const randomIndex = Math.floor(Math.random() * verses.length);
  const selectedVerse = verses[randomIndex];

  // Insere no DOM
  verseTextEl.textContent = selectedVerse.text;
  verseRefEl.textContent = selectedVerse.reference;
  
  // Opcional: Adiciona atributo data-category para estilização eventual
  const parentCard = verseTextEl.closest('.verse-of-the-day');
  if (parentCard) {
    parentCard.setAttribute('data-category', selectedVerse.category);
  }
}
