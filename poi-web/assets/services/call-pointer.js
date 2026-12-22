/*
 * CMO-269 (PRD $5 T7) — Call by primary input, same media rule as CMO-270 Directions.
 *
 * `pointer: coarse` → first press dials (`tel:`) with no reveal-only step.
 * Otherwise → call-actions.js copies and shows the number under the button.
 */
(function (global) {
  'use strict';

  if (global.tpCallPointer) {
    return;
  }

  function touchPrimary() {
    try {
      return global.matchMedia('(hover: none) and (pointer: coarse)').matches;
    } catch (error) {
      return false;
    }
  }

  /** True when the first Call press should go straight to `tel:`. */
  function dialOnFirstPress() {
    return touchPrimary();
  }

  global.tpCallPointer = {
    dialOnFirstPress: dialOnFirstPress,
    touchPrimary: touchPrimary,
  };
})(window);