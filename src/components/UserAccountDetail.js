import { getUserDetails } from '../api/endpoints';

export async function UserAccountDetail(username) {
  try {
    const userDetails = await getUserDetails(username);
    const container = document.createElement('div');
    container.className = 'user-detail-container';
    container.innerHTML = `
            <img src="${userDetails.avatar_url}" alt="${userDetails.login} avatar" class="user-detail-avatar"/>
            <h2 class="user-detail-name">${userDetails.name || userDetails.login}</h2>`;
    if (userDetails.bio) {
      const bioEl = document.createElement('p');
      bioEl.className = 'user-detail-bio';
      bioEl.textContent = userDetails.bio;
      container.appendChild(bioEl);
    }
    return container;
  } catch (error) {
    console.error('Erreur lors de la récupération des détails utilisateur:', error);
  }
}
