/**
 * Prevents Angular change detection from
 * running with certain Web Component callbacks
 */
interface ZoneFlagsWindow extends Window {
  __Zone_disable_customElements?: boolean;
}

// eslint-disable-next-line no-underscore-dangle
(window as ZoneFlagsWindow).__Zone_disable_customElements = true;
