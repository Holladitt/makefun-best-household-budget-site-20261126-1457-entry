// main.js — titik masuk situs: memasang router begitu DOM siap.

import { init } from './router.js';

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
