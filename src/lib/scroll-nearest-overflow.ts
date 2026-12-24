const DEFAULT_OFFSET = 8;

function findOverflowParent(el: HTMLElement): HTMLElement | null {
  let parent = el.parentElement;
  while (parent) {
    const { overflowY } = getComputedStyle(parent);
    if (overflowY === 'auto' || overflowY === 'scroll') return parent;
    parent = parent.parentElement;
  }
  return null;
}

/** Scroll `el` into view using only the nearest overflow ancestor (not `scrollIntoView`). */
export function scrollChildIntoNearestOverflow(
  el: HTMLElement,
  offset = DEFAULT_OFFSET,
): void {
  const parent = findOverflowParent(el);
  if (!parent) return;
  const parentRect = parent.getBoundingClientRect();
  const elRect = el.getBoundingClientRect();
  const top = parent.scrollTop + (elRect.top - parentRect.top) - offset;
  parent.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
}
