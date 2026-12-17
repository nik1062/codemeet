const { getDb } = require('../config/firebase');

function normalizeValue(val) {
  if (val && typeof val === 'object' && typeof val.toDate === 'function') {
    return val.toDate();
  }
  if (Array.isArray(val)) {
    return val.map(normalizeValue);
  }
  if (val && typeof val === 'object' && !(val instanceof Date)) {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      out[k] = normalizeValue(v);
    }
    return out;
  }
  return val;
}

function getByPath(obj, dotPath) {
  if (!obj || typeof obj !== 'object') return undefined;
  if (Object.prototype.hasOwnProperty.call(obj, dotPath)) return obj[dotPath];
  const parts = dotPath.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length; i++) {
    if (cur == null) return undefined;
    if (Array.isArray(cur)) {
      const rest = parts.slice(i).join('.');
      return cur.map((item) => getByPath(item, rest));
    }
    cur = cur[parts[i]];
  }
  return cur;
}

function setByPath(obj, dotPath, value) {
  const parts = dotPath.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') {
      cur[parts[i]] = {};
    }
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = value;
}

function matchesCondition(actual, expected) {
  if (expected && typeof expected === 'object' && !(expected instanceof Date) && !(expected instanceof RegExp)) {
    const keys = Object.keys(expected);
    const isOperatorObj = keys.some((k) => k.startsWith('$'));
    if (isOperatorObj) {
      for (const op of keys) {
        const target = expected[op];
        if (op === '$in') {
          const arr = Array.isArray(actual) ? actual : [actual];
          const targets = (target || []).map((t) => (t != null ? String(t) : t));
          if (!arr.some((a) => targets.includes(a != null ? String(a) : a))) return false;
        } else if (op === '$ne') {
          if (String(actual) === String(target)) return false;
        } else if (op === '$gt') {
          if (!(actual > target)) return false;
        } else if (op === '$gte') {
          if (!(actual >= target)) return false;
        } else if (op === '$lt') {
          if (!(actual < target)) return false;
        } else if (op === '$lte') {
          if (!(actual <= target)) return false;
        } else if (op === '$regex') {
          const re = target instanceof RegExp ? target : new RegExp(target, expected.$options || '');
          if (!re.test(String(actual ?? ''))) return false;
        }
      }
      return true;
    }
  }

  if (expected instanceof RegExp) {
    return expected.test(String(actual ?? ''));
  }

  if (Array.isArray(actual)) {
    return actual.some((item) => matchesCondition(item, expected));
  }

  if (actual === undefined && expected === null) return true;
  if (actual instanceof Date && expected instanceof Date) {
    return actual.getTime() === expected.getTime();
  }
  if (actual != null && expected != null && (typeof actual === 'string' || typeof expected === 'string')) {
    return String(actual) === String(expected);
  }
  return actual === expected;
}

function matchesFilter(doc, filter = {}) {
  if (!filter || Object.keys(filter).length === 0) return true;
  for (const [key, val] of Object.entries(filter)) {
    if (key === '$or' && Array.isArray(val)) {
      if (!val.some((sub) => matchesFilter(doc, sub))) return false;
      continue;
    }
    if (key === '$and' && Array.isArray(val)) {
      if (!val.every((sub) => matchesFilter(doc, sub))) return false;
      continue;
    }
    const actual = key === '_id' || key === 'id' ? (doc._id || doc.id) : getByPath(doc, key);
    if (!matchesCondition(actual, val)) return false;
  }
  return true;
}

function applySelect(doc, selectSpec) {
  if (!doc || !selectSpec) return doc;
  const tokens = typeof selectSpec === 'string'
    ? selectSpec.trim().split(/\s+/).filter(Boolean)
    : Object.entries(selectSpec).map(([k, v]) => (v ? k : `-${k}`));

  if (tokens.length === 0) return doc;
  const isExclude = tokens.every((t) => t.startsWith('-'));
  const clone = { ...doc };

  if (isExclude) {
    for (const t of tokens) {
      delete clone[t.slice(1)];
    }
    return clone;
  }

  const out = { _id: doc._id, id: doc.id };
  for (const t of tokens) {
    const field = t.startsWith('+') ? t.slice(1) : t;
    if (Object.prototype.hasOwnProperty.call(doc, field)) {
      out[field] = doc[field];
    }
  }
  return out;
}

function applyUpdate(existing, update = {}) {
  const next = { ...existing };
  const hasOperators = Object.keys(update).some((k) => k.startsWith('$'));

  if (!hasOperators) {
    for (const [k, v] of Object.entries(update)) {
      if (k !== '_id' && k !== 'id') {
        setByPath(next, k, v);
      }
    }
  } else {
    if (update.$set) {
      for (const [k, v] of Object.entries(update.$set)) {
        if (k !== '_id' && k !== 'id') setByPath(next, k, v);
      }
    }
    if (update.$inc) {
      for (const [k, v] of Object.entries(update.$inc)) {
        const cur = Number(getByPath(next, k) || 0);
        setByPath(next, k, cur + Number(v));
      }
    }
    if (update.$push) {
      for (const [k, v] of Object.entries(update.$push)) {
        const arr = Array.isArray(getByPath(next, k)) ? [...getByPath(next, k)] : [];
        if (v && typeof v === 'object' && Array.isArray(v.$each)) {
          arr.push(...v.$each);
        } else {
          arr.push(v);
        }
        setByPath(next, k, arr);
      }
    }
    if (update.$addToSet) {
      for (const [k, v] of Object.entries(update.$addToSet)) {
        const arr = Array.isArray(getByPath(next, k)) ? [...getByPath(next, k)] : [];
        if (!arr.some((item) => JSON.stringify(item) === JSON.stringify(v))) {
          arr.push(v);
        }
        setByPath(next, k, arr);
      }
    }
    if (update.$pull) {
      for (const [k, v] of Object.entries(update.$pull)) {
        const arr = Array.isArray(getByPath(next, k)) ? getByPath(next, k) : [];
        const filtered = arr.filter((item) => {
          if (v && typeof v === 'object') return !matchesFilter(item, v);
          return String(item) !== String(v);
        });
        setByPath(next, k, filtered);
      }
    }
  }

  next.updatedAt = new Date();
  return next;
}

function stripUndefined(obj) {
  if (Array.isArray(obj)) return obj.map(stripUndefined);
  if (obj && typeof obj === 'object' && !(obj instanceof Date)) {
    const clean = {};
    for (const [k, v] of Object.entries(obj)) {
      if (v !== undefined) clean[k] = stripUndefined(v);
    }
    return clean;
  }
  return obj;
}

const modelRegistry = new Map();

function createFirestoreModel(collectionName, options = {}) {
  const {
    defaults = () => ({}),
    refs = {},
    methods = {},
    beforeSave = null
  } = options;

  function hydrate(id, rawData) {
    if (!rawData) return null;
    const data = normalizeValue(rawData);
    const doc = {
      ...data,
      _id: id,
      id
    };

    for (const [mName, mFn] of Object.entries(methods)) {
      Object.defineProperty(doc, mName, {
        value: mFn.bind(doc),
        enumerable: false,
        configurable: true
      });
    }

    Object.defineProperty(doc, 'toObject', {
      value: () => ({ ...doc }),
      enumerable: false,
      configurable: true
    });

    Object.defineProperty(doc, 'toJSON', {
      value: () => ({ ...doc }),
      enumerable: false,
      configurable: true
    });

    Object.defineProperty(doc, 'save', {
      value: async () => {
        const toPersist = { ...doc };
        delete toPersist._id;
        delete toPersist.id;
        toPersist.updatedAt = new Date();
        if (!toPersist.createdAt) toPersist.createdAt = new Date();
        if (beforeSave) await beforeSave(toPersist, doc);
        const col = getDb().collection(collectionName);
        if (doc._id) {
          await col.doc(String(doc._id)).set(stripUndefined(toPersist));
          Object.assign(doc, toPersist, { _id: String(doc._id), id: String(doc._id) });
        } else {
          const ref = await col.add(stripUndefined(toPersist));
          Object.assign(doc, toPersist, { _id: ref.id, id: ref.id });
        }
        return doc;
      },
      enumerable: false,
      configurable: true
    });

    return doc;
  }

  async function resolvePopulate(docs, populateSpecs) {
    if (!populateSpecs || populateSpecs.length === 0) return docs;
    const isSingle = !Array.isArray(docs);
    const list = isSingle ? (docs ? [docs] : []) : docs;

    for (const spec of populateSpecs) {
      const pathStr = typeof spec === 'string' ? spec : spec.path;
      const selectStr = typeof spec === 'object' ? spec.select : undefined;
      const targetModelName = (typeof spec === 'object' && spec.model) || refs[pathStr];
      const targetModel = modelRegistry.get(targetModelName);
      if (!targetModel) continue;

      for (const doc of list) {
        const val = getByPath(doc, pathStr);
        if (!val) continue;
        if (Array.isArray(val)) {
          const resolved = await Promise.all(
            val.map(async (id) => {
              if (id && typeof id === 'object' && id._id) return id;
              let q = targetModel.findById(String(id));
              if (selectStr) q = q.select(selectStr);
              return await q;
            })
          );
          setByPath(doc, pathStr, resolved.filter(Boolean));
        } else if (typeof val === 'string') {
          let q = targetModel.findById(val);
          if (selectStr) q = q.select(selectStr);
          const resolved = await q;
          if (resolved) setByPath(doc, pathStr, resolved);
        }
      }
    }

    return isSingle ? list[0] || null : list;
  }

  class QueryBuilder {
    constructor(executor) {
      this._executor = executor;
      this._select = null;
      this._sort = null;
      this._limit = null;
      this._skip = 0;
      this._populates = [];
    }

    select(spec) {
      this._select = spec;
      return this;
    }

    sort(spec) {
      this._sort = spec;
      return this;
    }

    limit(n) {
      this._limit = Number(n);
      return this;
    }

    skip(n) {
      this._skip = Number(n);
      return this;
    }

    populate(pathOrSpec, select) {
      if (typeof pathOrSpec === 'string') {
        this._populates.push({ path: pathOrSpec, select });
      } else if (pathOrSpec) {
        this._populates.push(pathOrSpec);
      }
      return this;
    }

    lean() {
      return this;
    }

    async exec() {
      let result = await this._executor();
      if (Array.isArray(result)) {
        if (this._sort) {
          const entries = typeof this._sort === 'string'
            ? this._sort.trim().split(/\s+/).map((k) => (k.startsWith('-') ? [k.slice(1), -1] : [k, 1]))
            : Object.entries(this._sort);
          result.sort((a, b) => {
            for (const [field, dir] of entries) {
              const av = getByPath(a, field);
              const bv = getByPath(b, field);
              const aTime = av instanceof Date ? av.getTime() : av;
              const bTime = bv instanceof Date ? bv.getTime() : bv;
              if (aTime < bTime) return dir === -1 ? 1 : -1;
              if (aTime > bTime) return dir === -1 ? -1 : 1;
            }
            return 0;
          });
        }
        if (this._skip > 0) result = result.slice(this._skip);
        if (this._limit != null) result = result.slice(0, this._limit);
      }

      if (this._populates.length > 0) {
        result = await resolvePopulate(result, this._populates);
      }

      if (this._select) {
        result = Array.isArray(result)
          ? result.map((d) => applySelect(d, this._select))
          : applySelect(result, this._select);
      }

      return result;
    }

    then(resolve, reject) {
      return this.exec().then(resolve, reject);
    }
  }

  function ModelConstructor(data = {}) {
    const now = new Date();
    const initial = {
      ...defaults(),
      ...data,
      createdAt: data.createdAt || now,
      updatedAt: data.updatedAt || now
    };
    return hydrate(data._id || data.id || null, initial);
  }

  ModelConstructor.collectionName = collectionName;

  ModelConstructor.find = (filter = {}) => {
    return new QueryBuilder(async () => {
      const snap = await getDb().collection(collectionName).get();
      const docs = [];
      snap.forEach((docSnap) => {
        const d = hydrate(docSnap.id, docSnap.data());
        if (matchesFilter(d, filter)) docs.push(d);
      });
      return docs;
    });
  };

  ModelConstructor.findOne = (filter = {}) => {
    return new QueryBuilder(async () => {
      if (filter._id || filter.id) {
        const id = String(filter._id || filter.id);
        const docSnap = await getDb().collection(collectionName).doc(id).get();
        if (!docSnap.exists) return null;
        const d = hydrate(docSnap.id, docSnap.data());
        return matchesFilter(d, filter) ? d : null;
      }
      const snap = await getDb().collection(collectionName).get();
      for (const docSnap of snap.docs) {
        const d = hydrate(docSnap.id, docSnap.data());
        if (matchesFilter(d, filter)) return d;
      }
      return null;
    });
  };

  ModelConstructor.findById = (id) => {
    return new QueryBuilder(async () => {
      if (!id) return null;
      const docSnap = await getDb().collection(collectionName).doc(String(id)).get();
      if (!docSnap.exists) return null;
      return hydrate(docSnap.id, docSnap.data());
    });
  };

  ModelConstructor.create = async (data) => {
    if (Array.isArray(data)) {
      return Promise.all(data.map((item) => ModelConstructor.create(item)));
    }
    const now = new Date();
    const payload = {
      ...defaults(),
      ...data,
      createdAt: data.createdAt || now,
      updatedAt: data.updatedAt || now
    };
    const customId = payload._id || payload.id;
    delete payload._id;
    delete payload.id;
    if (beforeSave) await beforeSave(payload, null);
    const col = getDb().collection(collectionName);
    if (customId) {
      await col.doc(String(customId)).set(stripUndefined(payload));
      return hydrate(String(customId), payload);
    }
    const ref = await col.add(stripUndefined(payload));
    return hydrate(ref.id, payload);
  };

  ModelConstructor.findByIdAndUpdate = (id, update, opts = {}) => {
    return new QueryBuilder(async () => {
      if (!id) return null;
      const ref = getDb().collection(collectionName).doc(String(id));
      const snap = await ref.get();
      if (!snap.exists) {
        if (opts.upsert) {
          return await ModelConstructor.create({ _id: String(id), ...applyUpdate(defaults(), update) });
        }
        return null;
      }
      const existing = hydrate(snap.id, snap.data());
      const updated = applyUpdate(existing, update);
      const toPersist = { ...updated };
      delete toPersist._id;
      delete toPersist.id;
      if (beforeSave) await beforeSave(toPersist, existing);
      await ref.set(stripUndefined(toPersist));
      return opts.new === false ? existing : hydrate(snap.id, toPersist);
    });
  };

  ModelConstructor.findOneAndUpdate = (filter, update, opts = {}) => {
    return new QueryBuilder(async () => {
      const existing = await ModelConstructor.findOne(filter);
      if (!existing) {
        if (opts.upsert) {
          const base = { ...defaults(), ...filter };
          delete base.$or;
          return await ModelConstructor.create(applyUpdate(base, update));
        }
        return null;
      }
      return await ModelConstructor.findByIdAndUpdate(existing._id, update, opts);
    });
  };

  ModelConstructor.findByIdAndDelete = (id) => {
    return new QueryBuilder(async () => {
      if (!id) return null;
      const ref = getDb().collection(collectionName).doc(String(id));
      const snap = await ref.get();
      if (!snap.exists) return null;
      const existing = hydrate(snap.id, snap.data());
      await ref.delete();
      return existing;
    });
  };

  ModelConstructor.deleteMany = async (filter = {}) => {
    const col = getDb().collection(collectionName);
    const snap = await col.get();
    let deletedCount = 0;
    const batch = getDb().batch();
    for (const docSnap of snap.docs) {
      const d = hydrate(docSnap.id, docSnap.data());
      if (matchesFilter(d, filter)) {
        batch.delete(docSnap.ref);
        deletedCount++;
      }
    }
    if (deletedCount > 0) await batch.commit();
    return { acknowledged: true, deletedCount };
  };

  ModelConstructor.countDocuments = async (filter = {}) => {
    const docs = await ModelConstructor.find(filter);
    return docs.length;
  };

  modelRegistry.set(collectionName, ModelConstructor);
  return ModelConstructor;
}

function registerModelAlias(alias, model) {
  modelRegistry.set(alias, model);
}

module.exports = {
  createFirestoreModel,
  registerModelAlias
};
