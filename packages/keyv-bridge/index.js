const EventEmitter = require('events');

/**
 * Self-contained Keyv bridge to resolve ESM/CJS compatibility issues
 * and provide the missing 'Keyv' named export.
 */
class Keyv extends EventEmitter {
    constructor(uri, opts) {
        super();
        this.opts = Object.assign({
            store: new Map(),
            namespace: 'keyv'
        }, typeof uri === 'string' ? { uri } : uri, opts);

        this.store = this.opts.store;
    }

    get(key) {
        return Promise.resolve(this.store.get(key));
    }

    set(key, value) {
        this.store.set(key, value);
        return Promise.resolve(true);
    }

    delete(key) {
        return Promise.resolve(this.store.delete(key));
    }

    clear() {
        if (typeof this.store.clear === 'function') {
            this.store.clear();
        }
        return Promise.resolve();
    }
}

const KeyvHooks = {
    PRE_SET: 'preSet',
    POST_SET: 'postSet',
    PRE_GET: 'preGet',
    POST_GET: 'postGet',
    PRE_GET_MANY: 'preGetMany',
    POST_GET_MANY: 'postGetMany',
    PRE_GET_RAW: 'preGetRaw',
    POST_GET_RAW: 'postGetRaw',
    PRE_GET_MANY_RAW: 'preGetManyRaw',
    POST_GET_MANY_RAW: 'postGetManyRaw',
    PRE_DELETE: 'preDelete',
    POST_DELETE: 'postDelete'
};

// Named exports for ESM compatibility
module.exports = Keyv;
module.exports.Keyv = Keyv;
module.exports.default = Keyv;
module.exports.KeyvHooks = KeyvHooks;
