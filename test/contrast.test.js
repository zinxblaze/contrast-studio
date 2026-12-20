const test = require("node:test");
const assert = require("node:assert/strict");
const { parseHex, relativeLuminance, contrastRatio, evaluate } = require("../src/contrast.js");

test("parses three- and six-digit hex colors", () => {
  assert.deepEqual(parseHex("#abc"), [170, 187, 204]);
  assert.deepEqual(parseHex("112233"), [17, 34, 51]);
});

test("rejects unsupported color syntax", () => {
  assert.throws(() => parseHex("red"), /hexadecimal/);
  assert.throws(() => parseHex("#12345"), /hexadecimal/);
  assert.throws(() => parseHex(null), /string/);
});

test("matches the WCAG black and white reference ratio", () => {
  assert.equal(relativeLuminance("#000000"), 0);
  assert.equal(relativeLuminance("#ffffff"), 1);
  assert.equal(contrastRatio("#000", "#fff"), 21);
});

test("evaluates AA and AAA thresholds without rounding the decision", () => {
  const strong = evaluate("#000", "#fff");
  assert.deepEqual([strong.aaNormal, strong.aaLarge, strong.aaaNormal, strong.aaaLarge], [true, true, true, true]);
  const weak = evaluate("#777", "#fff");
  assert.equal(weak.aaNormal, false);
  assert.equal(weak.aaLarge, true);
  assert.equal(weak.aaaNormal, false);
  assert.equal(weak.aaaLarge, false);
});

test("AA adjustment works on light, dark and midtone surfaces", () => {
  const { suggestForeground } = require("../src/contrast.js");
  for (const bg of ["#fff", "#000", "#777", "#1a6"]) {
    assert.ok(evaluate(suggestForeground(bg, bg), bg).aaNormal);
  }
  assert.equal(suggestForeground("#123", "#fff"), "#112233");
});
