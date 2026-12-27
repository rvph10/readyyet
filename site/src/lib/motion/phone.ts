export const isPhone = () => matchMedia("(max-width: 767px)").matches;

// Lets a phone paint and answer a touch between two pieces of work. Safari has
// no requestIdleCallback.
export const idle = () =>
  new Promise<void>((resolve) => {
    if ("requestIdleCallback" in window) requestIdleCallback(() => resolve(), { timeout: 1000 });
    else setTimeout(resolve, 50);
  });
