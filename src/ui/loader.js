export function showLoading(container) {
  container.innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
      <p>Chargement en cours...</p>
    </div>
  `;
}
