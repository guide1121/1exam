// app.js - เวอร์ชันแก้ไขสมบูรณ์
// - หน้าแรกแสดงเฉพาะ subject cards
// - แต่ละชุดเป็น 15 ข้อ, เวลา 15 นาที
// - Navigation ข้ามข้อได้, immediate feedback, บันทึกผลลง localStorage

/* ========== ค่าคงที่และข้อมูล ========== */
const NUM_QUESTIONS_PER_TEST = 15;
const DEFAULT_TIME_SECONDS = 15 * 60; // 15 นาที
const STORAGE_KEY = "quiz_platform_results_v1";

const SUBJECTS = {
  javascript: {
    key: "javascript",
    title: "JavaScript",
    description: "JavaScript (Basics, Control, OOP, DOM, Array, Types)",
  },
};

// Question pool (50 ข้อ ตัวอย่าง) - ขยายเติมได้
const QUESTION_POOL = [
  {
    id: "q01",
    text: "const a = 1; a = 2; จะเกิดอะไร",
    choices: [
      "ไม่มีอะไร",
      "เกิด TypeError/ไม่อนุญาต",
      "a เปลี่ยนเป็น 2",
      "a เป็น undefined",
    ],
    correctIndex: 1,
    explanation: "const ไม่อนุญาตให้ reassign",
    topic: "Variables",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q02",
    text: "let vs var ข้อใดถูกต้อง",
    choices: [
      "let มี block scope, var ไม่มี",
      "var มี block scope, let ไม่มี",
      "ทั้งเหมือนกัน",
      "ทั้งไม่ถูก",
    ],
    correctIndex: 0,
    explanation: "let เป็น block-scoped; var ผูก function/global",
    topic: "Variables",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q03",
    text: "ผลของ ('1' == 1) และ ('1' === 1) ตามลำดับคือ",
    choices: ["true , true", "true , false", "false , true", "false , false"],
    correctIndex: 1,
    explanation: "== แปลง type ก่อน; === เปรียบเทียบชนิดด้วย",
    topic: "Types",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q04",
    text: "typeof [] คืนค่าอะไร",
    choices: ["'array'", "'object'", "'list'", "'collection'"],
    correctIndex: 1,
    explanation: "Array เป็น object ใน JS",
    topic: "Types",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q05",
    text: "Array.prototype.map คืนค่าเป็นอะไร",
    choices: ["undefined", "array ใหม่", "number", "boolean"],
    correctIndex: 1,
    explanation: "map สร้าง array ใหม่จากการแปลงทุก element",
    topic: "Array",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q06",
    text: "Array.prototype.filter ทำหน้าที่อะไร",
    choices: [
      "กรองเป็น array ใหม่",
      "เปลี่ยน array เดิม",
      "รวมค่าเป็นเดียว",
      "ไม่คืนค่า",
    ],
    correctIndex: 0,
    explanation: "filter คืน array ที่ผ่านเงื่อนไข",
    topic: "Array",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q07",
    text: "ผลลัพธ์ 5 % 2 คืออะไร",
    choices: ["2", "1", "0.5", "Error"],
    correctIndex: 1,
    explanation: "% คือ remainder; 5%2 = 1",
    topic: "Operators",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q08",
    text: "การประกาศฟังก์ชันแบบ arrow ถูกต้องคือ",
    choices: ["function f(){}", "let f = (x)=>x*2", "def f(x):", "func => x"],
    correctIndex: 1,
    explanation: "let f=(x)=>x*2 เป็น arrow function",
    topic: "Functions",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q09",
    text: "คำสั่ง for...of ทำอะไร",
    choices: [
      "วน array ได้ค่าทีละ element",
      "เหมือน for...in",
      "ใช้กับ objects ได้โดยตรง",
      "หยุดหลังครั้งเดียว",
    ],
    correctIndex: 0,
    explanation: "for...of ให้ค่าทีละ element ของ iterable",
    topic: "Control",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q10",
    text: "for...in ให้ค่าอะไรเมื่อใช้กับ array",
    choices: ["index (key)", "value", "ทั้งคู่", "none"],
    correctIndex: 0,
    explanation: "for...in ให้ key / index ของ property",
    topic: "Control",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q11",
    text: "Promise.resolve(x) คืนค่าอะไร",
    choices: ["Promise ที่ resolved", "ค่า x โดยตรง", "Error", "undefined"],
    correctIndex: 0,
    explanation: "คืน Promise ที่ resolved ด้วย x",
    topic: "Async",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q12",
    text: "คำสั่ง async/await ใช้ทำอะไร",
    choices: [
      "จัดการ asynchronous แบบ synchronous style",
      "ทำให้ synchronous เป็น async",
      "ไม่มีประโยชน์",
      "ลดความเร็ว",
    ],
    correctIndex: 0,
    explanation: "ใช้เขียน async code แบบอ่านง่าย",
    topic: "Async",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q13",
    text: "document.querySelectorAll คืนค่าเป็นอะไร",
    choices: ["Element", "NodeList", "Array", "String"],
    correctIndex: 1,
    explanation: "คืน NodeList ของ elements ที่ match",
    topic: "DOM",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q14",
    text: "document.getElementById('x') คืนค่าอะไร",
    choices: ["NodeList", "Element เดียวหรือ null", "Array", "String"],
    correctIndex: 1,
    explanation: "คืน element ตัวเดียวหรือ null",
    topic: "DOM",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q15",
    text: "วิธีลบ child node ใช้คำสั่งใด",
    choices: [
      "child.remove(parent)",
      "parent.removeChild(child)",
      "element.delete(child)",
      "removeChild(parent)",
    ],
    correctIndex: 1,
    explanation: "ใช้ parent.removeChild(child)",
    topic: "DOM",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q16",
    text: "this ใน arrow function อ้างถึงอะไร",
    choices: [
      "this ของ arrow เอง",
      "this ของ lexical scope รอบๆ",
      "window เสมอ",
      "undefined",
    ],
    correctIndex: 1,
    explanation: "arrow function ไม่มี this ของตัวเอง; ใช้ lexical this",
    topic: "Functions",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q17",
    text: "การประกาศ class ใน ES6 ใช้ syntax ใด",
    choices: [
      "function Class(){}",
      "class Name { constructor(){} }",
      "new class Name()",
      "define class Name",
    ],
    correctIndex: 1,
    explanation: "ใช้ class ... constructor()",
    topic: "OOP",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q18",
    text: "extends ใน class ใช้ทำอะไร",
    choices: [
      "สร้าง instance",
      "สืบทอด superclass",
      "ลบ method",
      "export class",
    ],
    correctIndex: 1,
    explanation: "extends ใช้สืบทอด class",
    topic: "OOP",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q19",
    text: "super() ภายใน constructor มีไว้ทำอะไร",
    choices: [
      "เรียก constructor ของ subclass",
      "เรียก constructor ของ superclass",
      "เรียก method ชื่อ super",
      "สร้าง object ใหม่",
    ],
    correctIndex: 1,
    explanation: "super() เรียก constructor ของ superclass",
    topic: "OOP",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q20",
    text: "ข้อใดเป็นการเปรียบเทียบแบบ strict",
    choices: ["==", "===", "!=", "=:"],
    correctIndex: 1,
    explanation: "=== เป็น strict equality",
    topic: "Operators",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q21",
    text: "NaN === NaN ให้ค่าอะไร",
    choices: ["true", "false", "NaN", "Error"],
    correctIndex: 1,
    explanation: "NaN ไม่เท่ากันกับตัวมันเอง จึง false",
    topic: "Types",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q22",
    text: "isNaN('x') ให้ค่าอะไร",
    choices: ["true", "false", "'x'", "undefined"],
    correctIndex: 0,
    explanation: "isNaN('x') true เพราะไม่ใช่ตัวเลข",
    topic: "Types",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q23",
    text: "Number.parseInt('10.9') ให้ค่าใด",
    choices: ["10", "10.9", "NaN", "11"],
    correctIndex: 0,
    explanation: "parseInt แปลงเป็น integer 10",
    topic: "Types",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q24",
    text: "Math.pow(2,3) ให้ค่าเท่าใด",
    choices: ["5", "6", "8", "9"],
    correctIndex: 2,
    explanation: "2^3 = 8",
    topic: "Built-in",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q25",
    text: "String.prototype.split(',') ทำอะไร",
    choices: ["รวม string", "ตัดเป็น array โดย comma", "replace comma", "trim"],
    correctIndex: 1,
    explanation: "split(',') แยกสตริงเป็น array",
    topic: "String",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q26",
    text: "template literal ใช้ syntax แบบใด",
    choices: [
      "'Hello ${name}'",
      "`Hello ${name}`",
      '"Hello ${name}"',
      "%Hello%",
    ],
    correctIndex: 1,
    explanation: "ใช้ backticks `...`",
    topic: "String",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q27",
    text: "JSON.stringify ทำอะไร",
    choices: [
      "แปลง object เป็น JSON string",
      "แปลง string เป็น object",
      "validate JSON",
      "parse JSON",
    ],
    correctIndex: 0,
    explanation: "แปลง object เป็น JSON string",
    topic: "Data",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q28",
    text: "JSON.parse ทำหน้าที่",
    choices: [
      "parse JSON เป็น object",
      "stringify object",
      "validate JSON",
      "ไม่ทำอะไร",
    ],
    correctIndex: 0,
    explanation: "JSON.parse แปลง JSON string เป็น object",
    topic: "Data",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q29",
    text: "localStorage.setItem('k','v') เก็บข้อมูลไว้ที่ใด",
    choices: [
      "session storage",
      "localStorage ของ browser",
      "server",
      "cookie",
    ],
    correctIndex: 1,
    explanation: "เก็บใน localStorage ของ browser",
    topic: "Web API",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q30",
    text: "sessionStorage ต่างจาก localStorage อย่างไร",
    choices: [
      "sessionStorage ข้อมูลหายเมื่อปิด tab/window",
      "localStorage หายเมื่อปิด",
      "เหมือนกัน",
      "sessionStorage บน server",
    ],
    correctIndex: 0,
    explanation: "sessionStorage จะหายเมื่อปิด tab/window",
    topic: "Web API",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q31",
    text: "Event bubbling คืออะไร",
    choices: [
      "เหตุการณ์ไหลจาก child ไป parent",
      "เหตุการณ์ไหลจาก parent ไป child",
      "เหตุการณ์หยุดทันที",
      "ไม่มีจริง",
    ],
    correctIndex: 0,
    explanation: "bubbling ไหลจาก child ขึ้น parent",
    topic: "DOM",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q32",
    text: "addEventListener('click', fn, true) true หมายถึงอะไร",
    choices: [
      "useCapture = true (capture phase)",
      "once = true",
      "passive = true",
      "stopPropagation",
    ],
    correctIndex: 0,
    explanation: "third arg true หมายจับ event ใน capture phase",
    topic: "DOM",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q33",
    text: "ปุ่ม submit ในฟอร์มส่งค่าโดยใช้ event ใด",
    choices: ["click", "submit", "change", "input"],
    correctIndex: 1,
    explanation: "ฟอร์มส่งผ่าน event submit",
    topic: "Forms",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q34",
    text: "การเรียก fetch(url).then(resp => resp.json()) ทำอะไร",
    choices: [
      "ส่ง request และ parse JSON response",
      "ส่ง request แบบ sync",
      "validate url",
      "สร้าง JSON",
    ],
    correctIndex: 0,
    explanation: "fetch ส่ง HTTP แล้ว .json() parse body เป็น object",
    topic: "Async",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q35",
    text: "Hoisting คืออะไร",
    choices: [
      "การยกการประกาศตัวแปร/ฟังก์ชันขึ้นก่อนประมวลผล",
      "การย้ายโค้ดขึ้น server",
      "การ compile code",
      "ไม่มีจริง",
    ],
    correctIndex: 0,
    explanation: "Hoisting ย้าย declaration ไปก่อน runtime",
    topic: "Scope",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q36",
    text: "var x = 1; function f(){ console.log(x); var x = 2; } f(); ผลลัพธ์คืออะไร",
    choices: ["1", "2", "undefined", "error"],
    correctIndex: 2,
    explanation: "var x ภายในฟังก์ชันถูก hoisted แต่ยังไม่ init -> undefined",
    topic: "Scope",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q37",
    text: "คำสั่ง new Promise((res, rej)=>{...}) ทำอะไร",
    choices: [
      "สร้าง Promise object",
      "resolve promise",
      "reject promise",
      "run sync",
    ],
    correctIndex: 0,
    explanation: "สร้าง Promise ใหม่",
    topic: "Async",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q38",
    text: "Array.prototype.includes('a') คืนค่าอะไร",
    choices: ["index", "true/false", "arrayใหม่", "undefined"],
    correctIndex: 1,
    explanation: "includes คืน true/false ว่ามีหรือไม่",
    topic: "Array",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q39",
    text: "Default parameter ใช้ syntax อย่างไร",
    choices: [
      "function f(a=1){}",
      "function f(default a){ }",
      "let a : 1",
      "function f(a ?? 1) {}",
    ],
    correctIndex: 0,
    explanation: "function f(a=1){} กำหนด default",
    topic: "Functions",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q40",
    text: "Destructuring assignment ใช้สำหรับอะไร",
    choices: [
      "ดึงค่าจาก object/array ไปตัวแปร",
      "ทำ loop",
      "สร้าง function",
      "กำหนด type",
    ],
    correctIndex: 0,
    explanation: "ใช้ดึงค่าจาก object/array",
    topic: "Syntax",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q41",
    text: "Spread operator ...arr ทำอะไร",
    choices: [
      "กระจายค่าจาก array เป็นรายการ",
      "รวม array เป็นตัวเดียว",
      "ลบ element",
      "clone function",
    ],
    correctIndex: 0,
    explanation: "...arr กระจาย elements",
    topic: "Syntax",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q42",
    text: "Object.keys(obj) คืนค่าอะไร",
    choices: ["array ของ keys", "array ของ values", "entries", "undefined"],
    correctIndex: 0,
    explanation: "คืน array ของ key ของ obj",
    topic: "Object",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q43",
    text: "Promise.all([p1,p2]) คืนค่าเมื่อใด",
    choices: [
      "เมื่อทุก promise resolve",
      "เมื่อหนึ่ง resolve",
      "ทันที",
      "เมื่อ reject ตัวแรก",
    ],
    correctIndex: 0,
    explanation: "คืน Promise resolve เมื่อทุกตัว resolve",
    topic: "Async",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q44",
    text: "Error handling ใน async/await ใช้คำสั่งใด",
    choices: ["try...catch", "then...catch", "if...else", "throw only"],
    correctIndex: 0,
    explanation: "ใช้ try...catch ครอบ await เพื่อจับ error",
    topic: "Async",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q45",
    text: "Symbol คืออะไร",
    choices: [
      "primitive unique identifier",
      "array type",
      "object method",
      "function",
    ],
    correctIndex: 0,
    explanation: "Symbol เป็น primitive ที่ unique",
    topic: "Types",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q46",
    text: "WeakMap ต่างจาก Map อย่างไร",
    choices: [
      "key ไม่ prevent garbage collection",
      "key เป็น string เสมอ",
      "value immutable",
      "ไม่มีความต่าง",
    ],
    correctIndex: 0,
    explanation: "WeakMap เก็บ weak ref เป็น key ช่วย GC",
    topic: "Data",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q47",
    text: "การ clone object แบบ shallow ใช้วิธีใด",
    choices: [
      "JSON.parse(JSON.stringify(obj))",
      "Object.assign({}, obj)",
      "ทั้งสอง",
      "ไม่มีวิธี",
    ],
    correctIndex: 2,
    explanation: "ทั้งสองใช้ทำ shallow copy (แต่ JSON มีข้อจำกัด)",
    topic: "Object",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q48",
    text: "Event.preventDefault() ทำอะไร",
    choices: [
      "ป้องกันพฤติกรรม default ของ event",
      "หยุด propagation",
      "remove event",
      "bind event",
    ],
    correctIndex: 0,
    explanation: "ป้องกัน behavior เริ่มต้น เช่น submit form",
    topic: "DOM",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q49",
    text: "localStorage.getItem('k') คืนค่าอะไรถ้าไม่มี key",
    choices: ["null", "undefined", "''", "Error"],
    correctIndex: 0,
    explanation: "จะคืน null หากไม่มี key",
    topic: "Web API",
    weight: 1,
    subject: "javascript",
  },
  {
    id: "q50",
    text: "วิธีเช็กว่าเป็น array ใช้อะไร",
    choices: [
      "typeof arr === 'array'",
      "Array.isArray(arr)",
      "arr instanceof Array only",
      "arr.constructor === 'Array'",
    ],
    correctIndex: 1,
    explanation: "Array.isArray(arr) เป็นวิธีมาตรฐาน",
    topic: "Array",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q51",
    text: "var กับ let ต่างกันอย่างไรในเรื่อง scope",
    choices: [
      "var เป็น block scope",
      "let เป็น function scope",
      "var เป็น function scope",
      "ทั้งคู่เป็น global scope",
    ],
    correctIndex: 2,
    explanation: "var มี function scope ส่วน let มี block scope",
    topic: "Variables",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q52",
    text: "const number = 5; number = 10; จะเกิดอะไร",
    choices: [
      "ไม่มีอะไร",
      "number เปลี่ยนเป็น 10",
      "เกิด SyntaxError",
      "เกิด TypeError",
    ],
    correctIndex: 3,
    explanation: "const ไม่สามารถเปลี่ยนค่าได้หลัง assign",
    topic: "Variables",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q53",
    text: "typeof true ให้ผลลัพธ์เป็นอะไร",
    choices: ["boolean", "string", "number", "undefined"],
    correctIndex: 0,
    explanation: "true เป็นค่าประเภท boolean",
    topic: "Types",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q54",
    text: "ค่าของ typeof null คืออะไร",
    choices: ["null", "object", "undefined", "boolean"],
    correctIndex: 1,
    explanation: "typeof null ให้ผลเป็น 'object' แม้จะดูขัดแย้ง",
    topic: "Types",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q55",
    text: "ฟังก์ชันแบบ arrow function เขียนอย่างไร",
    choices: [
      "function() => {}",
      "() => {}",
      "=> function()",
      "function => ()",
    ],
    correctIndex: 1,
    explanation: "Arrow function ใช้รูปแบบ () => {}",
    topic: "Functions",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q56",
    text: "ฟังก์ชันใดต่อไปนี้ return ค่า",
    choices: [
      "function show() { alert('Hi') }",
      "function sum(a,b) { return a+b }",
      "function log() { console.log('x') }",
      "function greet() { alert('Hello') }",
    ],
    correctIndex: 1,
    explanation: "ฟังก์ชัน sum มีคำสั่ง return",
    topic: "Functions",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q57",
    text: "ฟังก์ชันที่รับฟังก์ชันอื่นเป็น argument เรียกว่าอะไร",
    choices: ["Callback", "Arrow", "Constructor", "High-order"],
    correctIndex: 3,
    explanation:
      "High-order function คือฟังก์ชันที่รับหรือ return ฟังก์ชันอื่น",
    topic: "Functions",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q58",
    text: "ฟังก์ชันที่ใช้ใน setTimeout(fn, 2000) คืออะไร",
    choices: ["Callback", "Arrow", "Constructor", "High-order"],
    correctIndex: 0,
    explanation: "setTimeout ใช้ callback function เพื่อเรียกเมื่อครบเวลา",
    topic: "Functions",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q59",
    text: "class ใน JavaScript ใช้ keyword ใดในการสร้าง",
    choices: ["function", "object", "class", "constructor"],
    correctIndex: 2,
    explanation: "ใช้ keyword 'class' เพื่อประกาศคลาส",
    topic: "OOP",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q60",
    text: "method constructor ในคลาสมีหน้าที่อะไร",
    choices: [
      "เรียก method",
      "กำหนด properties",
      "สร้าง object",
      "กำหนดค่าตั้งต้น",
    ],
    correctIndex: 3,
    explanation: "constructor ใช้กำหนดค่าตั้งต้นเมื่อสร้าง object",
    topic: "OOP",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q61",
    text: "การสืบทอดคลาสใช้ keyword ใด",
    choices: ["inherit", "extends", "super", "class"],
    correctIndex: 1,
    explanation: "ใช้ extends เพื่อสืบทอดคลาสแม่",
    topic: "OOP",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q62",
    text: "super() ใช้เพื่ออะไรใน subclass",
    choices: [
      "เรียก method จาก object",
      "เรียก constructor ของคลาสแม่",
      "เรียก function ภายนอก",
      "สร้าง object ใหม่",
    ],
    correctIndex: 1,
    explanation: "super() เรียก constructor ของคลาสแม่",
    topic: "OOP",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q63",
    text: "document.getElementById('demo') คืนค่าอะไร",
    choices: ["Node", "Array", "String", "Number"],
    correctIndex: 0,
    explanation: "คืนค่าเป็น Node ของ element ที่มี id='demo'",
    topic: "DOM",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q64",
    text: "document.querySelector('.btn') คืนค่าอะไร",
    choices: ["Node", "NodeList", "Array", "String"],
    correctIndex: 0,
    explanation: "querySelector คืนค่า Node แรกที่ตรง selector",
    topic: "DOM",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q65",
    text: "document.querySelectorAll('.btn') คืนค่าอะไร",
    choices: ["Node", "NodeList", "Array", "String"],
    correctIndex: 1,
    explanation: "querySelectorAll คืนค่า NodeList",
    topic: "DOM",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q66",
    text: "innerHTML ใช้เพื่ออะไร",
    choices: [
      "อ่านค่าจาก input",
      "เปลี่ยน style",
      "อ่าน/เขียน HTML ภายใน element",
      "ลบ element",
    ],
    correctIndex: 2,
    explanation: "innerHTML ใช้เพื่ออ่านหรือเขียน HTML ภายใน element",
    topic: "DOM",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q67",
    text: "event onclick เกิดเมื่อใด",
    choices: [
      "เมื่อโหลดหน้าเว็บ",
      "เมื่อคลิก element",
      "เมื่อ mouseover",
      "เมื่อ submit form",
    ],
    correctIndex: 1,
    explanation: "onclick เกิดเมื่อผู้ใช้คลิก element",
    topic: "DOM",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q68",
    text: "typeof undefined คืออะไร",
    choices: ["null", "undefined", "object", "string"],
    correctIndex: 1,
    explanation: "typeof undefined คือ 'undefined'",
    topic: "Types",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q69",
    text: "ค่าของ typeof NaN คืออะไร",
    choices: ["NaN", "number", "undefined", "object"],
    correctIndex: 1,
    explanation: "NaN เป็นค่าประเภท number แม้จะหมายถึงไม่ใช่ตัวเลข",
    topic: "Types",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q70",
    text: "Array.isArray([1,2,3]) ให้ผลลัพธ์เป็นอะไร",
    choices: ["true", "false", "undefined", "error"],
    correctIndex: 0,
    explanation: "Array.isArray ใช้ตรวจว่าเป็น array หรือไม่",
    topic: "Types",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q71",
    text: "Math.pow(2,3) ให้ผลลัพธ์เป็นเท่าไร",
    choices: ["6", "8", "9", "5"],
    correctIndex: 1,
    explanation: "2 ยกกำลัง 3 = 8",
    topic: "Built-in Objects",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q72",
    text: "new Date().getFullYear() คืนค่าอะไร",
    choices: ["ปีปัจจุบัน", "เดือน", "วัน", "เวลา"],
    correctIndex: 0,
    explanation: "getFullYear คืนค่าปีปัจจุบันจาก Date object",
    topic: "Built-in Objects",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q73",
    text: "Array method ที่ใช้เพิ่มสมาชิกท้าย array คืออะไร",
    choices: ["pop()", "push()", "shift()", "unshift()"],
    correctIndex: 1,
    explanation: "push() ใช้เพิ่มสมาชิกท้าย array",
    topic: "Built-in Objects",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q74",
    text: "Array method ที่ใช้ลบสมาชิกท้าย array คืออะไร",
    choices: ["pop()", "push()", "shift()", "unshift()"],
    correctIndex: 0,
    explanation: "pop() ใช้ลบสมาชิกท้าย array",
    topic: "Built-in Objects",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q75",
    text: "if (true) { const x = 5; } console.log(x); จะเกิดอะไร",
    choices: ["5", "undefined", "ReferenceError", "null"],
    correctIndex: 2,
    explanation: "x เป็น block-scoped จึงไม่สามารถเข้าถึงนอก block ได้",
    topic: "Scope",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q76",
    text: "ฟังก์ชันที่ return ฟังก์ชันอีกตัวเรียกว่าอะไร",
    choices: ["Callback", "High-order", "Arrow", "Constructor"],
    correctIndex: 1,
    explanation: "High-order function สามารถ return ฟังก์ชันได้",
    topic: "Functions",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q77",
    text: "ฟังก์ชันที่ใช้ใน map() คืออะไร",
    choices: ["Callback", "Arrow", "Constructor", "High-order"],
    correctIndex: 0,
    explanation: "map() ใช้ callback function เพื่อประมวลผลแต่ละ element",
    topic: "Functions",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q78",
    text: "ฟังก์ชันที่ใช้ใน filter() คืออะไร",
    choices: ["Callback", "Arrow", "Constructor", "High-order"],
    correctIndex: 0,
    explanation: "filter() ใช้ callback function เพื่อกรองข้อมูล",
    topic: "Functions",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q79",
    text: "ฟังก์ชันที่ใช้ใน setTimeout(fn, 2000) จะถูกเรียกเมื่อใด",
    choices: ["ทันที", "หลัง 2 วินาที", "เมื่อโหลดหน้าเว็บ", "เมื่อคลิกปุ่ม"],
    correctIndex: 1,
    explanation: "setTimeout เรียกฟังก์ชันหลังจากเวลาที่กำหนด",
    topic: "Functions",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q80",
    text: "ฟังก์ชัน displayFullname(name) { return () => console.log(name); } คืออะไร",
    choices: ["Arrow function", "Closure", "Callback", "Constructor"],
    correctIndex: 1,
    explanation: "ฟังก์ชันนี้สร้าง closure ที่เข้าถึงตัวแปร name",
    topic: "Functions",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q81",
    text: "let x = 5; if (true) { let x = 10; } console.log(x); จะได้ค่าอะไร",
    choices: ["10", "5", "undefined", "error"],
    correctIndex: 1,
    explanation: "x ภายใน block ไม่กระทบ x ภายนอก",
    topic: "Scope",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q82",
    text: "var x = 5; if (true) { var x = 10; } console.log(x); จะได้ค่าอะไร",
    choices: ["10", "5", "undefined", "error"],
    correctIndex: 0,
    explanation: "var ไม่มี block scope จึงถูก override",
    topic: "Scope",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q83",
    text: "const x = 'Mahidol'; console.log(x); x = 'Other'; จะเกิดอะไร",
    choices: ["เปลี่ยนค่าได้", "ไม่มีอะไร", "TypeError", "SyntaxError"],
    correctIndex: 2,
    explanation: "const ไม่สามารถเปลี่ยนค่าได้หลัง assign",
    topic: "Variables",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q84",
    text: "class ใช้เพื่ออะไรใน JavaScript",
    choices: [
      "สร้าง object",
      "สร้าง template สำหรับ object",
      "เรียกฟังก์ชัน",
      "สร้าง array",
    ],
    correctIndex: 1,
    explanation: "class คือ template สำหรับสร้าง object",
    topic: "OOP",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q85",
    text: "method constructor() ใน class จะถูกเรียกเมื่อใด",
    choices: [
      "เมื่อเรียก method",
      "เมื่อสร้าง object ด้วย new",
      "เมื่อโหลดหน้าเว็บ",
      "เมื่อเรียก function",
    ],
    correctIndex: 1,
    explanation: "constructor จะถูกเรียกเมื่อใช้ new สร้าง object",
    topic: "OOP",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q86",
    text: "class A { method() {} } class B extends A {} B จะมี method() หรือไม่",
    choices: ["ไม่มี", "มี", "error", "ต้องประกาศใหม่"],
    correctIndex: 1,
    explanation: "B สืบทอด method() จาก A",
    topic: "OOP",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q87",
    text: "document.getElementById('demo') ใช้เพื่ออะไร",
    choices: [
      "สร้าง element",
      "ลบ element",
      "เข้าถึง element ด้วย id",
      "เปลี่ยน style",
    ],
    correctIndex: 2,
    explanation: "ใช้เพื่อเข้าถึง element ที่มี id='demo'",
    topic: "DOM",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q88",
    text: "document.querySelectorAll('.btn') คืนค่าอะไร",
    choices: ["Node", "NodeList", "Array", "String"],
    correctIndex: 1,
    explanation: "คืนค่า NodeList ของทุก element ที่ตรง selector",
    topic: "DOM",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q89",
    text: "innerHTML ใช้เพื่ออะไร",
    choices: [
      "เปลี่ยน style",
      "เปลี่ยนเนื้อหา HTML ภายใน element",
      "ลบ element",
      "เพิ่ม event",
    ],
    correctIndex: 1,
    explanation: "innerHTML ใช้เพื่อเปลี่ยนเนื้อหา HTML",
    topic: "DOM",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q90",
    text: "ฟังก์ชันที่สามารถเก็บไว้ใน array ได้เรียกว่าอะไร",
    choices: ["Callback", "First-class function", "Arrow", "Constructor"],
    correctIndex: 1,
    explanation: "First-class function สามารถเก็บในตัวแปรหรือ array ได้",
    topic: "Functions",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q91",
    text: "ฟังก์ชันที่สามารถ return ฟังก์ชันอื่นได้เรียกว่าอะไร",
    choices: ["Callback", "Arrow", "High-order", "Constructor"],
    correctIndex: 2,
    explanation: "High-order function สามารถ return ฟังก์ชันอื่นได้",
    topic: "Functions",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q92",
    text: "let x = 10; typeof x คืออะไร",
    choices: ["number", "string", "boolean", "undefined"],
    correctIndex: 0,
    explanation: "x เป็นตัวเลข จึง typeof เป็น 'number'",
    topic: "Types",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q93",
    text: "typeof true คืออะไร",
    choices: ["boolean", "string", "number", "undefined"],
    correctIndex: 0,
    explanation: "true เป็นค่าประเภท boolean",
    topic: "Types",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q94",
    text: "typeof 'Mahidol' คืออะไร",
    choices: ["number", "string", "boolean", "object"],
    correctIndex: 1,
    explanation: "'Mahidol' เป็น string",
    topic: "Types",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q95",
    text: "ฟังก์ชันที่ใช้ตรวจว่าเป็น array หรือไม่คืออะไร",
    choices: ["isArray()", "Array.isArray()", "typeof()", "checkArray()"],
    correctIndex: 1,
    explanation: "Array.isArray() ใช้ตรวจว่าเป็น array หรือไม่",
    topic: "Built-in Objects",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q96",
    text: "ฟังก์ชัน Math.pow(2,3) คืนค่าอะไร",
    choices: ["6", "8", "9", "5"],
    correctIndex: 1,
    explanation: "2 ยกกำลัง 3 = 8",
    topic: "Built-in Objects",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q97",
    text: "ฟังก์ชันที่ใช้สร้าง object จาก class คืออะไร",
    choices: ["new", "create", "class", "object"],
    correctIndex: 0,
    explanation: "ใช้ new เพื่อสร้าง object จาก class",
    topic: "OOP",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q98",
    text: "ฟังก์ชันที่ใช้เปลี่ยนค่า property ของ object คืออะไร",
    choices: ["get()", "set()", "assign", "โดยตรงผ่าน obj.prop = value"],
    correctIndex: 3,
    explanation: "สามารถเปลี่ยนค่า property โดยตรงผ่าน obj.prop = value",
    topic: "OOP",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q99",
    text: "ฟังก์ชันที่ใช้เรียก method ของ object คืออะไร",
    choices: ["obj.method()", "method(obj)", "call(obj)", "obj.callMethod()"],
    correctIndex: 0,
    explanation: "เรียก method ด้วย obj.method()",
    topic: "OOP",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q100",
    text: "ฟังก์ชันที่ใช้ใน DOM เพื่อเปลี่ยนข้อความใน element คืออะไร",
    choices: ["innerText", "textContent", "innerHTML", "ทั้งหมด"],
    correctIndex: 3,
    explanation:
      "ทั้ง innerText, textContent และ innerHTML ใช้เปลี่ยนข้อความได้",
    topic: "DOM",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q101",
    text: "ฟังก์ชัน typeof ใช้เพื่ออะไร",
    choices: [
      "เปลี่ยนค่าตัวแปร",
      "ตรวจชนิดข้อมูล",
      "สร้างตัวแปรใหม่",
      "ลบตัวแปร",
    ],
    correctIndex: 1,
    explanation: "typeof ใช้ตรวจชนิดข้อมูลของตัวแปร",
    topic: "Types",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q102",
    text: "ค่าของ typeof {} คืออะไร",
    choices: ["array", "object", "null", "undefined"],
    correctIndex: 1,
    explanation: "{} เป็น object เปล่า",
    topic: "Types",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q103",
    text: "ค่าของ typeof [] คืออะไร",
    choices: ["array", "object", "undefined", "null"],
    correctIndex: 1,
    explanation: "array ก็เป็น object ใน JavaScript",
    topic: "Types",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q104",
    text: "ค่าของ typeof function(){} คืออะไร",
    choices: ["object", "function", "undefined", "string"],
    correctIndex: 1,
    explanation: "ฟังก์ชันมีชนิดเป็น 'function'",
    topic: "Types",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q105",
    text: "ค่าของ typeof undefined คืออะไร",
    choices: ["null", "undefined", "object", "string"],
    correctIndex: 1,
    explanation: "typeof undefined คือ 'undefined'",
    topic: "Types",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q106",
    text: "ค่าของ typeof null คืออะไร",
    choices: ["null", "object", "undefined", "boolean"],
    correctIndex: 1,
    explanation: "typeof null ให้ผลเป็น 'object'",
    topic: "Types",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q107",
    text: "ฟังก์ชันที่ไม่มีการ return ค่าเรียกว่าอะไร",
    choices: [
      "void function",
      "alert function",
      "non-returning function",
      "ฟังก์ชันที่ไม่คืนค่า",
    ],
    correctIndex: 3,
    explanation: "ฟังก์ชันที่ไม่มี return คือฟังก์ชันที่ไม่คืนค่า",
    topic: "Functions",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q108",
    text: "ฟังก์ชันที่มีการ return ค่าเรียกว่าอะไร",
    choices: ["returning function", "callback", "arrow", "constructor"],
    correctIndex: 0,
    explanation: "ฟังก์ชันที่มี return คือ returning function",
    topic: "Functions",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q109",
    text: "Arrow function ใช้สัญลักษณ์ใด",
    choices: ["->", "=>", "<=", "=="],
    correctIndex: 1,
    explanation: "Arrow function ใช้ =>",
    topic: "Functions",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q110",
    text: "ฟังก์ชันที่สามารถส่งเป็น argument ได้เรียกว่าอะไร",
    choices: ["Callback", "First-class", "Arrow", "Constructor"],
    correctIndex: 1,
    explanation: "First-class function สามารถส่งเป็น argument ได้",
    topic: "Functions",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q111",
    text: "ฟังก์ชันที่ใช้ใน setTimeout คืออะไร",
    choices: ["Callback", "Arrow", "Constructor", "High-order"],
    correctIndex: 0,
    explanation: "setTimeout ใช้ callback function",
    topic: "Functions",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q112",
    text: "ฟังก์ชันที่สามารถ return ฟังก์ชันอื่นได้เรียกว่าอะไร",
    choices: ["Callback", "Arrow", "High-order", "Constructor"],
    correctIndex: 2,
    explanation: "High-order function สามารถ return ฟังก์ชันได้",
    topic: "Functions",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q113",
    text: "ฟังก์ชันที่สามารถเก็บใน array ได้เรียกว่าอะไร",
    choices: ["Callback", "First-class", "Arrow", "Constructor"],
    correctIndex: 1,
    explanation: "First-class function สามารถเก็บใน array ได้",
    topic: "Functions",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q114",
    text: "ฟังก์ชันที่สามารถเข้าถึงตัวแปรภายนอกได้เรียกว่าอะไร",
    choices: ["Closure", "Callback", "Arrow", "Constructor"],
    correctIndex: 0,
    explanation: "Closure คือฟังก์ชันที่เข้าถึงตัวแปรภายนอกได้",
    topic: "Closures",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q115",
    text: "let และ const มี scope แบบใด",
    choices: ["Global", "Function", "Block", "Module"],
    correctIndex: 2,
    explanation: "let และ const มี block scope",
    topic: "Scope",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q116",
    text: "var มี scope แบบใด",
    choices: ["Block", "Function", "Global", "Module"],
    correctIndex: 1,
    explanation: "var มี function scope",
    topic: "Scope",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q117",
    text: "ตัวแปรที่ประกาศในฟังก์ชันจะมี scope แบบใด",
    choices: ["Global", "Local", "Block", "Module"],
    correctIndex: 1,
    explanation: "ตัวแปรในฟังก์ชันมี local scope",
    topic: "Scope",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q118",
    text: "class ใช้เพื่ออะไรใน OOP",
    choices: ["สร้าง object", "กำหนด template", "เรียก method", "สร้าง array"],
    correctIndex: 1,
    explanation: "class คือ template สำหรับ object",
    topic: "OOP",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q119",
    text: "constructor() ใช้เพื่ออะไรใน class",
    choices: [
      "เรียก method",
      "กำหนดค่าตั้งต้น",
      "สร้าง array",
      "เปลี่ยนชื่อ class",
    ],
    correctIndex: 1,
    explanation: "constructor ใช้กำหนดค่าตั้งต้นเมื่อสร้าง object",
    topic: "OOP",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q120",
    text: "extends ใช้เพื่ออะไรใน class",
    choices: ["สืบทอด class", "เรียก method", "สร้าง object", "ลบ property"],
    correctIndex: 0,
    explanation: "extends ใช้สืบทอด class แม่",
    topic: "OOP",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q121",
    text: "super() ใช้เพื่ออะไรใน subclass",
    choices: [
      "เรียก method",
      "เรียก constructor ของ class แม่",
      "สร้าง object",
      "ลบ property",
    ],
    correctIndex: 1,
    explanation: "super() ใช้เรียก constructor ของ class แม่",
    topic: "OOP",
    weight: 3,
    subject: "javascript",
  },
  {
    id: "q122",
    text: "document.getElementById('demo') คืนค่าอะไร",
    choices: ["Node", "Array", "String", "Number"],
    correctIndex: 0,
    explanation: "คืนค่า Node ของ element ที่มี id='demo'",
    topic: "DOM",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q123",
    text: "document.querySelectorAll('.btn') คืนค่าอะไร",
    choices: ["Node", "NodeList", "Array", "String"],
    correctIndex: 1,
    explanation: "คืนค่า NodeList ของทุก element ที่ตรง selector",
    topic: "DOM",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q124",
    text: "innerHTML ใช้เพื่ออะไร",
    choices: [
      "เปลี่ยน style",
      "เปลี่ยนเนื้อหา HTML",
      "ลบ element",
      "เพิ่ม event",
    ],
    correctIndex: 1,
    explanation: "innerHTML ใช้เพื่อเปลี่ยนเนื้อหา HTML",
    topic: "DOM",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q125",
    text: "onclick คือ event ที่เกิดเมื่อใด",
    choices: [
      "เมื่อโหลดหน้าเว็บ",
      "เมื่อคลิก element",
      "เมื่อ mouseover",
      "เมื่อ submit form",
    ],
    correctIndex: 1,
    explanation: "onclick เกิดเมื่อผู้ใช้คลิก element",
    topic: "DOM",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q126",
    text: "ฟังก์ชันที่ใช้ตรวจว่าเป็น array หรือไม่คืออะไร",
    choices: ["isArray()", "Array.isArray()", "typeof()", "checkArray()"],
    correctIndex: 1,
    explanation: "Array.isArray() ใช้ตรวจว่าเป็น array หรือไม่",
    topic: "Built-in Objects",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q127",
    text: "Math.pow(2,3) คืนค่าอะไร",
    choices: ["6", "8", "9", "5"],
    correctIndex: 1,
    explanation: "2 ยกกำลัง 3 = 8",
    topic: "Built-in Objects",
    weight: 2,
    subject: "javascript",
  },
  {
    id: "q128",
    text: "ฟังก์ชันที่ใช้เพิ่มสมาชิกท้าย array คืออะไร",
    choices: ["pop()", "push()", "shift()", "unshift()"],
    correctIndex: 1,
    explanation: "push() ใช้เพิ่มสมาชิกท้าย array",
    topic: "Built-in Objects",
    weight: 2,
    subject: "javascript",
  },
];

/* ========== runtime state & refs ========== */
let state = {
  subjectKey: null,
  quizQuestions: [],
  answersState: [],
  currentIndex: 0,
  timerSeconds: DEFAULT_TIME_SECONDS,
  timerInterval: null,
};

let refs = {}; // cached DOM refs

/* ========== helpers ========== */
function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function weightedSample(pool, n, subjectKey) {
  const candidates = pool.filter((q) => q.subject === subjectKey);
  if (candidates.length <= n) return shuffleArray(candidates);
  const bucket = [];
  candidates.forEach((q) => {
    const w = Math.max(1, Math.floor(q.weight || 1));
    for (let i = 0; i < w; i++) bucket.push(q);
  });
  const picked = new Set();
  const result = [];
  while (result.length < n && bucket.length) {
    const idx = Math.floor(Math.random() * bucket.length);
    const q = bucket[idx];
    if (!picked.has(q.id)) {
      picked.add(q.id);
      result.push(q);
    }
    for (let i = bucket.length - 1; i >= 0; i--) {
      if (bucket[i].id === q.id) bucket.splice(i, 1);
    }
  }
  if (result.length < n) {
    const remaining = candidates.filter((c) => !picked.has(c.id));
    result.push(...shuffleArray(remaining).slice(0, n - result.length));
  }
  return result;
}

function formatTime(sec) {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(2, "0");
  const s = (sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function saveResult(record) {
  const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  all.unshift(record);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all.slice(0, 50)));
}
function loadResults() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

/* ========== DOMContentLoaded: cache refs, hide panels, init UI ========== */
document.addEventListener("DOMContentLoaded", () => {
  refs = {
    subjectsContainer: document.getElementById("subjects"),
    historyList: document.getElementById("history-list"),
    clearHistoryBtn: document.getElementById("clear-history"),
    startArea: document.getElementById("subject-selection"),
    quizArea: document.getElementById("quiz-area"),
    quizTitle: document.getElementById("quiz-title"),
    timerEl: document.getElementById("timer"),
    questionNav: document.getElementById("question-nav"),
    questionPanel: document.getElementById("question-panel"),
    currentEl: document.getElementById("current"),
    totalEl: document.getElementById("total"),
    qTextEl: document.getElementById("question-text"),
    answersListEl: document.getElementById("answers-list"),
    explanationEl: document.getElementById("explanation"),
    prevBtn: document.getElementById("prev-btn"),
    nextBtn: document.getElementById("next-btn"),
    submitBtn: document.getElementById("submit-btn"),
    quitBtn: document.getElementById("quit-btn"),
    resultArea: document.getElementById("result-area"),
    scoreSummaryEl: document.getElementById("score-summary"),
    answerReviewEl: document.getElementById("answer-review"),
    retakeBtn: document.getElementById("retake-btn"),
    backHomeBtn: document.getElementById("back-home-btn"),
  };

  // hide all interactive panels on load (only subject cards show)
  if (refs.quizArea) refs.quizArea.classList.add("hidden");
  if (refs.questionPanel) refs.questionPanel.classList.add("hidden");
  if (refs.resultArea) refs.resultArea.classList.add("hidden");
  if (refs.questionNav) refs.questionNav.classList.add("hidden");
  if (refs.timerEl) refs.timerEl.textContent = formatTime(DEFAULT_TIME_SECONDS);

  initSubjectsUI();
  renderHistory();
  wireHandlers();
});

/* ========== UI: subjects & history ========== */
function initSubjectsUI() {
  refs.subjectsContainer.innerHTML = "";
  Object.values(SUBJECTS).forEach((s) => {
    const poolCount = QUESTION_POOL.filter((q) => q.subject === s.key).length;
    const card = document.createElement("div");
    card.className = "subject-card";
    card.innerHTML = `
      <h3>${s.title}</h3>
      <div class="subject-meta">${s.description}</div>
      <div class="subject-meta">คำถามใน pool: ${poolCount}</div>
      <div class="subject-meta">ชุดละ ${NUM_QUESTIONS_PER_TEST} ข้อ · เวลา: 15 นาที</div>
      <div style="margin-top:8px"><button class="start-subject control-btn" data-key="${s.key}">เริ่มข้อสอบ</button></div>
    `;
    refs.subjectsContainer.appendChild(card);
  });

  refs.subjectsContainer.querySelectorAll(".start-subject").forEach((btn) => {
    btn.addEventListener("click", () => startTestForSubject(btn.dataset.key));
  });
}

function renderHistory() {
  const all = loadResults();
  refs.historyList.innerHTML = "";
  if (all.length === 0) {
    refs.historyList.innerHTML = "<li>ยังไม่มีผลการทำข้อสอบ</li>";
    return;
  }
  all.slice(0, 10).forEach((r) => {
    const li = document.createElement("li");
    const time = new Date(r.timestamp).toLocaleString();
    li.innerHTML = `<strong>${SUBJECTS[r.subject].title}</strong> — ${
      r.correct
    }/${r.total} (${r.percent}%) <span class="muted">[${time}]</span>`;
    refs.historyList.appendChild(li);
  });
}

/* ========== Start test (no setup) ========== */
function startTestForSubject(subjectKey) {
  state.subjectKey = subjectKey;
  const selected = weightedSample(
    QUESTION_POOL,
    NUM_QUESTIONS_PER_TEST,
    subjectKey
  );
  state.quizQuestions = selected.map((q) => ({ ...q }));
  state.currentIndex = 0;
  state.timerSeconds = DEFAULT_TIME_SECONDS;
  state.answersState = state.quizQuestions.map((q) => {
    const base = q.choices.map((c, i) => ({ text: c, originalIndex: i }));
    const shuffled = shuffleArray(base);
    const correctShuffled = shuffled.findIndex(
      (s) => s.originalIndex === q.correctIndex
    );
    return {
      chosenIndex: null,
      correctIndex: correctShuffled,
      shuffledChoices: shuffled.map((s) => s.text),
      locked: false,
    };
  });

  // show quiz UI
  refs.startArea.classList.add("hidden");
  refs.quizArea.classList.remove("hidden");
  refs.questionPanel.classList.remove("hidden");
  refs.resultArea.classList.add("hidden");
  if (refs.questionNav) refs.questionNav.classList.remove("hidden");
  refs.timerEl.textContent = formatTime(state.timerSeconds);

  renderQuestionNav();
  renderQuestion();
  startTimer();
}

/* ========== Navigation render/update ========== */
function renderQuestionNav() {
  if (!refs.questionNav) return;
  refs.questionNav.innerHTML = "";
  refs.questionNav.classList.remove("hidden");
  state.quizQuestions.forEach((q, i) => {
    const btn = document.createElement("button");
    btn.className = "qbtn";
    btn.textContent = i + 1;
    btn.dataset.index = i;
    btn.addEventListener("click", () => {
      state.currentIndex = i;
      renderQuestion();
    });
    refs.questionNav.appendChild(btn);
  });
  updateNavState();
}

function updateNavState() {
  if (!refs.questionNav) return;
  const btns = refs.questionNav.querySelectorAll(".qbtn");
  btns.forEach((b) => {
    const idx = parseInt(b.dataset.index, 10);
    b.classList.remove("current", "answered");
    if (idx === state.currentIndex) b.classList.add("current");
    if (state.answersState[idx] && state.answersState[idx].locked)
      b.classList.add("answered");
  });
}

/* ========== Render question ========== */
function renderQuestion() {
  const q = state.quizQuestions[state.currentIndex];
  const s = state.answersState[state.currentIndex];
  refs.quizTitle.textContent = SUBJECTS[state.subjectKey].title;
  refs.currentEl.textContent = state.currentIndex + 1;
  refs.totalEl.textContent = state.quizQuestions.length;
  refs.qTextEl.textContent = `${state.currentIndex + 1}. ${q.text}`;
  refs.answersListEl.innerHTML = "";
  refs.explanationEl.classList.add("hidden");
  refs.explanationEl.textContent = "";

  s.shuffledChoices.forEach((choice, idx) => {
    const li = document.createElement("li");
    const label = document.createElement("label");
    label.className = "answer";
    label.dataset.index = idx;
    label.innerHTML = `<span class="label">${choice}</span>`;
    if (s.locked) {
      if (idx === s.correctIndex) label.classList.add("correct");
      if (s.chosenIndex === idx && idx !== s.correctIndex)
        label.classList.add("wrong");
      if (idx !== s.correctIndex && idx !== s.chosenIndex)
        label.classList.add("dimmed");
    } else {
      label.addEventListener("click", () => onSelectAnswer(idx));
    }
    li.appendChild(label);
    refs.answersListEl.appendChild(li);
  });

  refs.prevBtn.disabled = state.currentIndex === 0;
  refs.nextBtn.disabled = state.currentIndex === state.quizQuestions.length - 1;

  const allLocked = state.answersState.every((x) => x.locked);
  refs.submitBtn.classList.toggle("hidden", !allLocked);

  if (s.locked) {
    refs.explanationEl.classList.remove("hidden");
    refs.explanationEl.textContent = q.explanation;
  }

  updateNavState();
}

/* ========== Answer selection (immediate feedback) ========== */
function onSelectAnswer(idx) {
  const s = state.answersState[state.currentIndex];
  if (s.locked) return;
  s.chosenIndex = idx;
  s.locked = true;

  const labels = refs.answersListEl.querySelectorAll(".answer");
  labels.forEach((lab, i) => {
    lab.classList.remove("correct", "wrong", "dimmed");
    if (i === s.correctIndex) lab.classList.add("correct");
    if (i === s.chosenIndex && i !== s.correctIndex) lab.classList.add("wrong");
    if (i !== s.correctIndex && i !== s.chosenIndex)
      lab.classList.add("dimmed");
  });

  const q = state.quizQuestions[state.currentIndex];
  refs.explanationEl.textContent = q.explanation;
  refs.explanationEl.classList.remove("hidden");

  if (state.answersState.every((x) => x.locked))
    refs.submitBtn.classList.remove("hidden");

  updateNavState();
}

/* ========== Timer ========== */
function startTimer() {
  clearInterval(state.timerInterval);
  refs.timerEl.textContent = formatTime(state.timerSeconds);
  state.timerInterval = setInterval(() => {
    state.timerSeconds--;
    if (state.timerSeconds <= 0) {
      clearInterval(state.timerInterval);
      state.timerSeconds = 0;
      onTimeUp();
    }
    refs.timerEl.textContent = formatTime(state.timerSeconds);
  }, 1000);
}
function onTimeUp() {
  try {
    alert("หมดเวลา — ระบบจะบันทึกและสรุปผลอัตโนมัติ");
  } catch (e) {}
  finalizeAndShowResult();
}

/* ========== Finalize & result ========== */
function finalizeAndShowResult() {
  clearInterval(state.timerInterval);
  let correct = 0;
  const review = state.quizQuestions.map((q, i) => {
    const s = state.answersState[i];
    if (s.chosenIndex === s.correctIndex) correct++;
    return {
      id: q.id,
      text: q.text,
      choices: s.shuffledChoices.slice(),
      chosenIndex: s.chosenIndex,
      correctIndex: s.correctIndex,
      explanation: q.explanation,
    };
  });

  const total = state.quizQuestions.length;
  const percent = Math.round((correct / total) * 100);
  const record = {
    id: `r_${Date.now()}`,
    timestamp: new Date().toISOString(),
    subject: state.subjectKey,
    total,
    correct,
    percent,
    review,
  };
  saveResult(record);

  refs.scoreSummaryEl.innerHTML = `<p><strong>คะแนน:</strong> ${correct} / ${total} (${percent}%)</p>`;
  refs.answerReviewEl.innerHTML = "<h4>คำตอบแต่ละข้อ</h4>";
  review.forEach((r, i) => {
    const div = document.createElement("div");
    div.className = "result-item";
    div.innerHTML = `<div><strong>${i + 1}. ${r.text}</strong></div>
      <div>คำตอบของคุณ: <strong>${
        r.chosenIndex === null ? "<em>ไม่ตอบ</em>" : r.choices[r.chosenIndex]
      }</strong></div>
      <div>เฉลย: <strong>${r.choices[r.correctIndex]}</strong></div>
      <div style="margin-top:6px;color:#374151">${r.explanation}</div>`;
    refs.answerReviewEl.appendChild(div);
  });

  refs.resultArea.classList.remove("hidden");
  refs.questionPanel.classList.add("hidden");
  if (refs.questionNav) refs.questionNav.classList.add("hidden");
  refs.submitBtn.classList.add("hidden");

  renderHistory();
}

/* ========== Handlers wiring ========== */
function wireHandlers() {
  refs.prevBtn.addEventListener("click", () => {
    if (state.currentIndex > 0) {
      state.currentIndex--;
      renderQuestion();
    }
  });
  refs.nextBtn.addEventListener("click", () => {
    if (state.currentIndex < state.quizQuestions.length - 1) {
      state.currentIndex++;
      renderQuestion();
    }
  });
  refs.submitBtn.addEventListener("click", finalizeAndShowResult);
  refs.quitBtn.addEventListener("click", () => {
    if (confirm("ต้องการยกเลิกการทำข้อสอบและกลับหน้าเลือกวิชาหรือไม่?")) {
      clearInterval(state.timerInterval);
      refs.quizArea.classList.add("hidden");
      refs.startArea.classList.remove("hidden");
      renderHistory();
    }
  });
  refs.retakeBtn.addEventListener("click", () => {
    if (!state.subjectKey) return;
    startTestForSubject(state.subjectKey);
  });
  refs.backHomeBtn.addEventListener("click", () => {
    clearInterval(state.timerInterval);
    refs.quizArea.classList.add("hidden");
    refs.startArea.classList.remove("hidden");
    renderHistory();
  });
  if (refs.clearHistoryBtn)
    refs.clearHistoryBtn.addEventListener("click", () => {
      if (confirm("ล้างประวัติผลการทดสอบจาก localStorage?")) {
        localStorage.removeItem(STORAGE_KEY);
        renderHistory();
      }
    });
}

/* ========== End of file ========== */
