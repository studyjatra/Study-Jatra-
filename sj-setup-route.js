/*! sj-setup-route.js — opens the class/course picker at #/setup.
 *  Loads after sj-core.js and sj-setup.js. Does not change any other route. */
(function () {
  'use strict';
  function open() {
    if (location.hash !== '#/setup' || !window.SJSetup) return;
    var box = document.getElementById('sj-setup-overlay');
    if (!box) {
      box = document.createElement('div');
      box.id = 'sj-setup-overlay';
      box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#f3f5fb;overflow:auto';
      document.body.appendChild(box);
    }
    box.style.display = 'block';
    window.SJSetup.mount(box, {
      onDone: function () {
        box.style.display = 'none';
        location.hash = '#/';
      }
    });
  }
  window.addEventListener('hashchange', open);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', open);
  else open();
})();
