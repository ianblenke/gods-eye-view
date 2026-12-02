import { GlobalRegistrator } from '@happy-dom/global-registrator';

/**
 * Give a component test a browser document; returns the teardown.
 * Call it from `before`/`after`, since other suites assert there is no DOM.
 */
export function installVueDom() {
  GlobalRegistrator.register({ url: 'http://localhost/' });
  // Vue starts a three second timer for a late devtools hook in any window that
  // looks like a real browser. The timer is still live when a test process ends,
  // and the gate reports it as a leak. Vue skips the timer for a user agent that
  // names jsdom (vuejs/core#4815), so the test window says so.
  Object.defineProperty(globalThis.navigator, 'userAgent', {
    configurable: true,
    value: `${globalThis.navigator.userAgent} jsdom`,
  });
  return () => GlobalRegistrator.unregister();
}
