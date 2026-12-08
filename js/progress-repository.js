/* Progress repository: application-level persistence boundary. */
(function (global) {
  'use strict';

  function createProgressRepository(storage, key, createDefault) {
    if (!storage || typeof storage.readJSON !== 'function' ||
        typeof storage.writeJSON !== 'function' || typeof storage.remove !== 'function') {
      throw new TypeError('A compatible storage adapter is required.');
    }
    if (typeof key !== 'string' || !key) {
      throw new TypeError('A non-empty progress key is required.');
    }
    if (typeof createDefault !== 'function') {
      throw new TypeError('A default progress factory is required.');
    }

    return Object.freeze({
      load() {
        return storage.readJSON(key, createDefault()) || createDefault();
      },
      save(progress) {
        return storage.writeJSON(key, progress);
      },
      remove() {
        return storage.remove(key);
      }
    });
  }

  global.DPProgress = Object.freeze({ create: createProgressRepository });
})(window);
