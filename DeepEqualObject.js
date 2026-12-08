// Deep equal comparison between 2 nested object



const deepEqual = (obj1, obj2) => {
    
    if(obj1 === obj2){
        return true;
    }
    
    if(obj1 === null || obj2 === null || typeof obj !== 'object' || typeof obj2 !== 'object'){
        return false;
    }
    
    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);
    
    if(keys1.length !== keys2.length){
        return false;
    }
    
    for(let key in keys1){
        if(!keys2.includes(key)){
            return false;
        }
        if(!deepEqual(obj1[key], obj2[key])){
            return false;
        }
    }
    
    return true;
}


// For advance version
function deepEqual(a, b, visited = new WeakMap()) {
  if (a === b) return true;

  if (
    a === null ||
    b === null ||
    typeof a !== "object" ||
    typeof b !== "object"
  ) {
    return false;
  }

  if (visited.get(a) === b) {
    return true;
  }

  visited.set(a, b);

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);

  if (keysA.length !== keysB.length) {
    return false;
  }

  for (const key of keysA) {
    if (!(key in b)) {
      return false;
    }

    if (!deepEqual(a[key], b[key], visited)) {
      return false;
    }
  }

  return true;
}
