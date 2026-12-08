// DeepClone objects

function deepClone(obj) {
  if (obj === null || typeof obj !== "object") {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => deepClone(item));
  }

  const clonedObj = {};

  for (const key in obj) {
    if (Object.hasOwn(obj, key)) {
      clonedObj[key] = deepClone(obj[key]);
    }
  }

  return clonedObj;
}

const original = { a: 1, b: { c: 2, d: [3, 4] }, e: new Date() }; 
const copy = deepClone(original); 
 console.log(copy);
// Limitation it doesn't handle date, map, circular references, symbol

// Advnace version using weak map
function deepClone(obj, cache = new WeakMap()) {
  if (obj === null || typeof obj !== "object") {
    return obj;
  }

  if (cache.has(obj)) {
    return cache.get(obj);
  }

  const clone = Array.isArray(obj) ? [] : {};

  cache.set(obj, clone);

  for (const key in obj) {
    if (Object.hasOwn(obj, key)) {
      clone[key] = deepClone(obj[key], cache);
    }
  }

  return clone;
}
