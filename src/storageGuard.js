const orig = Storage.prototype.setItem;

function strip(v, max) {
  if (typeof v === 'string') {
    const heavy = v.length > max && (v.slice(0, 5) === 'data:' || !/\s/.test(v.slice(0, 300)));
    return heavy ? '' : v;
  }
  if (Array.isArray(v)) return v.map((x) => strip(x, max));
  if (v && typeof v === 'object') {
    const o = {};
    Object.keys(v).forEach((k) => { o[k] = strip(v[k], max); });
    return o;
  }
  return v;
}

Storage.prototype.setItem = function (key, value) {
  try {
    return orig.call(this, key, value);
  } catch (err) {
    if (key === 'stoic_sessions') {
      const limits = [20000, 4000, 500];
      for (let i = 0; i < limits.length; i++) {
        try {
          const small = JSON.stringify(strip(JSON.parse(value), limits[i]));
          return orig.call(this, key, small);
        } catch (e2) { /* try a smaller limit */ }
      }
    }
    console.warn('localStorage is full, skipped saving "' + key + '"');
  }
};