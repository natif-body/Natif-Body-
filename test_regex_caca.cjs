const regex = new RegExp('\\bcaca', 'i');
console.log(regex.test("cacahuete")); // should be true

const regex2 = new RegExp('\\bcac', 'i');
console.log(regex2.test("cacahuete")); // should be true
