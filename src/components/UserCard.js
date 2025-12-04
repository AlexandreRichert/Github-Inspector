import { showLoading } from '../ui/loader.js';
import { showError } from '../ui/error.js';
import { showEmpty } from '../ui/empty.js';
import { showModal, initModalEvents } from './Modal.js';

export function GithubProfileCard(searchUsers) {
  const resultsContainer = document.querySelector('#search-results');
  const resultsHeading = document.querySelector('#results-heading');

  initModalEvents();

  document.querySelector('#search-form').addEventListener('submit', async e => {
    e.preventDefault();
    const query = document.querySelector('#search-input').value.trim();
    if (!query) return;
    try {
      showLoading(resultsContainer);
      const results = await searchUsers(query);
      resultsContainer.innerHTML = '';
      if (!results.items || results.items.length === 0) {
        showEmpty(resultsContainer, 'Aucun résultat trouvé');
        return;
      }
      resultsHeading.textContent = `${results.items.length} résultats trouvés`;
      results.items.forEach(user => {
        const article = document.createElement('article');
        article.className = 'user-article';

        const img = document.createElement('img');
        img.src = user.avatar_url;
        img.alt = `${user.login} avatar`;
        img.className = 'user-avatar';
        article.appendChild(img);

        const nameEl = document.createElement('h3');
        nameEl.textContent = user.login;
        nameEl.className = 'user-name';
        article.appendChild(nameEl);

        article.addEventListener('click', () => {
          showModal(user.login);
        });

        resultsContainer.appendChild(article);
      });
    } catch (error) {
      showError(resultsContainer, `Erreur: ${error.message}`);
    }
  });
}
