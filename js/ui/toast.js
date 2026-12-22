/** Lightweight notification pill used for short confirmations. */
export function createToast(element) {
  let hideTimerId = null;

  function show(message) {
    element.textContent = message;
    element.classList.add('is-visible');

    window.clearTimeout(hideTimerId);
    hideTimerId = window.setTimeout(() => {
      element.classList.remove('is-visible');
    }, 2000);
  }

  return { show };
}
