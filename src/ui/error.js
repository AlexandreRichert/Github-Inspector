export function showError(container, message) {
  container.innerHTML = `
    <div class="error-message">
      <p>❌ ${message}</p>
    </div>
  `;
}
