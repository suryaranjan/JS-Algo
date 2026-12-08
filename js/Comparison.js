console.log(null == undefined);   // true   (loose equality treats them as equal)
console.log(null === undefined);  // false  (different types)
console.log(Object.is(null, undefined)); // false
undefined === undefined // true
undefined == undefined  // true

Object.is(null, null)       // true
Object.is(undefined, undefined) // true
Object.is(null, undefined)  // false

Object.is(NaN, NaN)         // true
NaN === NaN                 // false

Object.is(+0, -0)           // false
+0 === -0                   // true

null === null           // true
null == null            // true

null === undefined      // false
null == undefined       // true

null == 0          // false
undefined == 0     // false
null == false      // false
undefined == false // false
typeof null
// object

typeof undefined
// undefined

console.log(NaN == NaN);          // false  (NaN is never equal to itself)
console.log(NaN === NaN);         // false
console.log(Object.is(NaN, NaN)); // true   (Object.is fixes this case)

console.log(0 == -0);             // true   (treated as equal)
console.log(0 === -0);            // true   (same type and value)
console.log(Object.is(0, -0));    // false  (distinguishes +0 and -0)

console.log("5" == 5);            // true   (string coerced to number)
console.log("5" === 5);           // false  (different types)
console.log(Object.is("5", 5));   // false

console.log(true == 1);           // true   (boolean coerced to number)
console.log(true === 1);          // false
console.log(Object.is(true, 1));  // false


// isNaN(n) -> checks for n to be NaN, it allows converting, like false => 0, "0"=> 0, then it evaluates
// Number.isNaN(n) -> does the same but do not allow conversion.
