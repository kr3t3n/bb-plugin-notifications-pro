// One title owner per window, even when both the sidebar and center are mounted.
let observer: MutationObserver | undefined;
let nativeTitle = "";
let writtenTitle: string | undefined;
let unread = 0;

function render() {
  if (document.title !== writtenTitle) nativeTitle = document.title;
  const next = `(${unread}) ${nativeTitle}`;
  if (document.title !== next) document.title = next;
  writtenTitle = document.title;
}

export function updateTitleBadge(count: number): void {
  unread = count;
  if (count === 0) {
    observer?.disconnect();
    observer = undefined;
    if (writtenTitle !== undefined && document.title === writtenTitle) {
      document.title = nativeTitle;
    }
    writtenTitle = undefined;
    return;
  }

  render();
  if (observer) return;
  observer = new MutationObserver(() => {
    if (document.title !== writtenTitle) render();
  });
  observer.observe(document.querySelector("title") ?? document.head, {
    childList: true,
    characterData: true,
    subtree: true,
  });
}
