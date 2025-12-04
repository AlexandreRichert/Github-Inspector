export function showEmpty(container, message) {
  container.innerHTML = `
    <div class="empty-state">
      <p>📭 ${message}</p>
    </div>
  `;
}
