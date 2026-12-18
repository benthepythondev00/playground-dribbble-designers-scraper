const {test} = require("node:test");
const assert = require("node:assert/strict");
const {validate, simulate, estimate} = require("../model.js");
const schema = require("../schema/input.json");
const snapshot = require("../schema/snapshot.json");
const demo = require("../examples/input.json");
const parse = x => validate(JSON.stringify(x), schema);

test("optional defaults and guard against empty list fallback", () => {
  assert.deepEqual(parse({}), {searchUrls: schema.properties.searchUrls.default, maxResults: 10});
  for (const searchUrls of [[], [null], "url", ["http://dribbble.com/designers"],
    ["https://dribbble.com.evil.example/designers"], ["https://dribbble.com/designers/../private"],
    Array(21).fill(demo.searchUrls[0])]) assert.throws(() => parse({searchUrls}));
  assert.throws(() => validate("{", schema));
  for (const obj of [[], null, {token:"test"}, {maxResults:0}, {maxResults:null},
    {maxResults:"2"}, {maxResults:1.5}, {maxResults:31}]) assert.throws(() => parse(obj));
});
test("upper bound is per URL and includes four start events", () => {
  for (const [tier, total] of Object.entries({FREE:0.0182,BRONZE:0.01638,SILVER:0.01547,GOLD:0.01456})) {
    const bill = estimate(parse(demo), snapshot, tier);
    assert.equal(bill.rows, 6);
    assert.equal(+bill.total.toFixed(7), total);
  }
  assert.equal(estimate(parse({searchUrls:Array(20).fill(demo.searchUrls[0]),maxResults:30}),snapshot,"FREE").rows,600);
});
test("an unseen card past the cap can be saved on a later page", () => {
  assert.deepEqual(simulate([["A","B","C"],["A","C","D"]],2),
    [["saved","saved","past limit"],["duplicate","saved","saved"]]);
});
