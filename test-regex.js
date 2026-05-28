const token = 'this?';
try {
  new RegExp(`\\b${token}\\b`);
  console.log("No error");
} catch (e) {
  console.error("Error:", e.message);
}

const token2 = 'c++';
try {
  new RegExp(`\\b${token2}\\b`);
  console.log("No error 2");
} catch (e) {
  console.error("Error 2:", e.message);
}
