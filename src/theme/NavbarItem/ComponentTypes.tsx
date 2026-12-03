/**
 * Adds the `custom-worldClock` navbar item type on top of whatever the active
 * theme (or another plugin) provides, so site owners don't need to swizzle.
 */
import ComponentTypes from '@theme-init/NavbarItem/ComponentTypes';
import WorldClock from '@theme/WorldClock';

export default {
  ...ComponentTypes,
  'custom-worldClock': WorldClock,
};
