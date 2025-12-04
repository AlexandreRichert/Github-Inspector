import { showLoading } from '../ui/loader.js';
import { getUserDetails, getUserRepos, getRepoCommits } from '../api/endpoints.js';
import { showError } from '../ui/error.js';

//Je l'avais déjà utilisé dans un autre projet avec moment .js, mais là je voulais faire sans dépendance externe.
// Pour être honnête, j'ai adapté un stackoverflow que j'ai trouvé
function dateFromNow(date) {
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  const intervals = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'week', seconds: 604800 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
    { label: 'second', seconds: 1 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(diffInSeconds / interval.seconds);
    if (count >= 1) {
      return count === 1 ? `${count} ${interval.label} ago` : `${count} ${interval.label}s ago`;
    }
  }

  return 'just now';
}

export async function showModal(username) {
  const modal = document.querySelector('#modal');
  const modalAvatar = document.querySelector('.modal-avatar');
  const modalUsername = document.querySelector('.modal-username');
  const modalBody = document.querySelector('.modal-body');

  modal.classList.add('modal--open');

  try {
    showLoading(modalBody);

    const [userDetails, repos] = await Promise.all([
      getUserDetails(username),
      getUserRepos(username),
    ]);

    modalAvatar.src = userDetails.avatar_url;
    modalAvatar.alt = `${userDetails.login} avatar`;
    modalUsername.textContent = userDetails.name || userDetails.login;

    if (repos.length === 0) {
      modalBody.innerHTML = `
        <div class="profile-view">
          <div class="profile-info">
            ${userDetails.bio ? `<p class="profile-bio">${userDetails.bio}</p>` : ''}
            <div class="profile-stats">
              <span>📍 ${userDetails.location || 'Non spécifié'}</span>
              <span>👥 ${userDetails.followers} followers</span>
              <span>📦 ${userDetails.public_repos} repos</span>
            </div>
            ${userDetails.blog ? `<a href="${userDetails.blog}" target="_blank" class="profile-link">🔗 ${userDetails.blog}</a>` : ''}
          </div>
          <h3 class="repos-title">Dépôts (0)</h3>
          <div class="empty-state">
            <p> Cet utilisateur n'a pas encore de dépôts publics</p>
          </div>
        </div>
      `;
      return;
    }

    modalBody.innerHTML = `
      <div class="profile-view">
        <div class="profile-info">
          ${userDetails.bio ? `<p class="profile-bio">${userDetails.bio}</p>` : ''}
          <div class="profile-stats">
            <span>📍 ${userDetails.location || 'Non spécifié'}</span>
            <span>👥 ${userDetails.followers} followers</span>
            <span>📦 ${userDetails.public_repos} repos</span>
          </div>
          ${userDetails.blog ? `<a href="${userDetails.blog}" target="_blank" class="profile-link">🔗 ${userDetails.blog}</a>` : ''}
        </div>

        <h3 class="repos-title">Dépôts (${repos.length})</h3>
        <div class="repos-list">
          ${repos
            .map(
              repo => `
            <article class="repo-card">
              <h4>${repo.name}</h4>
              <p>${repo.description || 'Pas de description'}</p>
              <div class="repo-stats">
                <span>⭐ ${repo.stargazers_count}</span>
                <span>🍴 ${repo.forks_count}</span>
                ${repo.language ? `<span>💻 ${repo.language}</span>` : ''}
              </div>
            </article>
          `
            )
            .join('')}
        </div>
      </div>
    `;

    const repoCards = modalBody.querySelectorAll('.repo-card');
    repoCards.forEach((card, index) => {
      card.addEventListener('click', () => {
        showRepoCommits(username, repos[index].name, userDetails, repos);
      });
    });
  } catch (error) {
    showError(modalBody, `Erreur: ${error.message}`);
  }
}

export async function showRepoCommits(username, repoName, userDetails, repos) {
  const modalBody = document.querySelector('.modal-body');

  try {
    showLoading(modalBody);

    const commits = await getRepoCommits(username, repoName);

    if (commits.length === 0) {
      modalBody.innerHTML = `
        <div class="commits-view">
          <button class="back-button">Retour aux dépôts</button>
          <h3 class="commits-title">Commits de ${repoName} (0)</h3>
          <div class="empty-state">
            <p>📭 Ce dépôt ne contient aucun commit</p>
          </div>
        </div>
      `;

      const backButton = modalBody.querySelector('.back-button');
      backButton.addEventListener('click', () => {
        showProfileView(userDetails, repos, username);
      });
      return;
    }

    modalBody.innerHTML = `
      <div class="commits-view">
        <button class="back-button">Retour aux dépôts</button>
        <h3 class="commits-title">Commits de ${repoName} (${commits.length})</h3>
        <div class="commits-list">
          ${commits
            .map(commit => {
              const date = new Date(commit.commit.author.date);
              const formattedDate = dateFromNow(date);
              const message =
                commit.commit.message.length > 80
                  ? commit.commit.message.substring(0, 80) + '...'
                  : commit.commit.message;

              return `
                  <article class="commit-card">
                    <div class="commit-header">
                      <span class="commit-sha">${commit.sha.substring(0, 7)}</span>
                      <span class="commit-date">${formattedDate}</span>
                    </div>
                    <p class="commit-message">${message}</p>
                    <p class="commit-author">👤 ${commit.commit.author.name}</p>
                  </article>
                `;
            })
            .join('')}
        </div>
      </div>
    `;

    const backButton = modalBody.querySelector('.back-button');
    backButton.addEventListener('click', () => {
      showProfileView(userDetails, repos, username);
    });
  } catch (error) {
    modalBody.innerHTML = `<div class="error-message"><p>❌ Erreur: ${error.message}</p></div>`;
  }
}

function showProfileView(userDetails, repos, username) {
  const modalBody = document.querySelector('.modal-body');

  if (repos.length === 0) {
    modalBody.innerHTML = `
      <div class="profile-view">
        <div class="profile-info">
          ${userDetails.bio ? `<p class="profile-bio">${userDetails.bio}</p>` : ''}
          <div class="profile-stats">
            <span>📍 ${userDetails.location || 'Non spécifié'}</span>
            <span>👥 ${userDetails.followers} followers</span>
            <span>📦 ${userDetails.public_repos} repos</span>
          </div>
          ${userDetails.blog ? `<a href="${userDetails.blog}" target="_blank" class="profile-link">🔗 ${userDetails.blog}</a>` : ''}
        </div>
        <h3 class="repos-title">Dépôts (0)</h3>
        <div class="empty-state">
          <p>📭 Cet utilisateur n'a pas encore de dépôts publics</p>
        </div>
      </div>
    `;
    return;
  }

  modalBody.innerHTML = `
    <div class="profile-view">
      <div class="profile-info">
        ${userDetails.bio ? `<p class="profile-bio">${userDetails.bio}</p>` : ''}
        <div class="profile-stats">
          <span>📍 ${userDetails.location || 'Non spécifié'}</span>
          <span>👥 ${userDetails.followers} followers</span>
          <span>📦 ${userDetails.public_repos} repos</span>
        </div>
        ${userDetails.blog ? `<a href="${userDetails.blog}" target="_blank" class="profile-link">🔗 ${userDetails.blog}</a>` : ''}
      </div>

      <h3 class="repos-title">Dépôts (${repos.length})</h3>
      <div class="repos-list">
        ${repos
          .map(
            repo => `
          <article class="repo-card">
            <h4>${repo.name}</h4>
            <p>${repo.description || 'Pas de description'}</p>
            <div class="repo-stats">
              <span>⭐ ${repo.stargazers_count}</span>
              <span>🍴 ${repo.forks_count}</span>
              ${repo.language ? `<span>💻 ${repo.language}</span>` : ''}
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    </div>
  `;

  // Réattacher les event listeners sur les repo-cards
  const repoCards = modalBody.querySelectorAll('.repo-card');
  repoCards.forEach((card, index) => {
    card.addEventListener('click', () => {
      showRepoCommits(username, repos[index].name, userDetails, repos);
    });
  });
}

/**
 * Ferme la modale
 */
export function closeModal() {
  const modal = document.querySelector('#modal');
  const modalBody = document.querySelector('.modal-body');
  const modalAvatar = document.querySelector('.modal-avatar');
  const modalUsername = document.querySelector('.modal-username');

  modal.classList.remove('modal--open');

  // Vider le contenu de la modale
  modalBody.innerHTML = '';
  modalAvatar.src = '';
  modalUsername.textContent = '';
}

/**
 * Initialise les événements de fermeture de la modale
 */
export function initModalEvents() {
  const overlay = document.querySelector('.modal-overlay');
  const closeBtn = document.querySelector('.modal-close');

  // Fermeture via bouton close
  closeBtn.addEventListener('click', closeModal);

  // Fermeture via overlay
  overlay.addEventListener('click', closeModal);

  // Fermeture via ESC
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeModal();
    }
  });
}
