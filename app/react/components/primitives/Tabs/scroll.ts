/**
 * Scrolls the nearest scrollable ancestor horizontally so that `el` (or, when `el` is a wrapper
 * without a box, its first child) is centred in it. Never touches the page scroll: tabs on
 * phones scroll sideways instead of wrapping, and the active tab is kept in view.
 */
export function scrollIntoHorizontalContainer(el: HTMLElement) {
  const target = el.getClientRects().length
    ? el
    : (el.firstElementChild as HTMLElement | null);
  const container = findScrollContainer(el.parentElement);
  if (!target || !container) {
    return;
  }
  const targetRect = target.getBoundingClientRect();
  const containerRect = container.getBoundingClientRect();
  const left =
    container.scrollLeft +
    (targetRect.left - containerRect.left) -
    (container.clientWidth - targetRect.width) / 2;
  // jsdom has no scrollTo
  if (typeof container.scrollTo === 'function') {
    container.scrollTo({ left, behavior: 'smooth' });
  } else {
    container.scrollLeft = left;
  }
}

function findScrollContainer(node: HTMLElement | null): HTMLElement | null {
  if (!node) {
    return null;
  }
  if (node.scrollWidth > node.clientWidth + 1) {
    return node;
  }
  return findScrollContainer(node.parentElement);
}
