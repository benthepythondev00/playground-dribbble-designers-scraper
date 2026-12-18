"use strict";

function validate(text, schema) {
  let obj;
  try { obj = JSON.parse(text); }
  catch { throw Error("Check the JSON syntax. Use double quotes and remove trailing commas."); }
  const fields = schema.properties;
  if (!obj || Array.isArray(obj) || typeof obj !== "object" ||
      Object.keys(obj).some(k => !Object.hasOwn(fields, k))) {
    throw Error("Use one object with searchUrls and maxResults only.");
  }
  const {searchUrls = fields.searchUrls.default, maxResults = fields.maxResults.default} = obj;
  if (!Array.isArray(searchUrls) || !searchUrls.length || searchUrls.length > 20) {
    throw Error("Enter 1 to 20 URLs. An empty list triggers the Berlin default. Only the first 20 URLs are processed.");
  }
  searchUrls.forEach((url, i) => {
    if (typeof url !== "string" || !/^https:\/\/dribbble\.com\/designers\/?(?:\?[^\s#\\]+)?$/.test(url)) {
      throw Error("Directory " + (i + 1) + " must start with https://dribbble.com/designers and use only optional query filters.");
    }
  });
  const rule = fields.maxResults;
  if (!Number.isInteger(maxResults) || maxResults < rule.minimum || maxResults > rule.maximum) {
    throw Error("Set maxResults to a whole number from " + rule.minimum + " to " + rule.maximum + ".");
  }
  return {searchUrls, maxResults};
}

// Rows skipped as duplicates do not consume the per-directory allowance.
function simulate(groups, limit) {
  const seen = new Set();
  return groups.map(ids => {
    let count = 0;
    return ids.map(id => {
      if (count === limit) return "past limit";
      if (seen.has(id)) return "duplicate";
      seen.add(id);
      count++;
      return "saved";
    });
  });
}

function estimate(input, snapshot, tier) {
  const rows = input.searchUrls.length * input.maxResults;
  const prices = snapshot.pricing;
  const start = Math.max(1, Math.ceil(snapshot.memory / 1024)) * prices["apify-actor-start"][tier];
  const perRow = prices["apify-default-dataset-item"][tier];
  return {rows, start, perRow, total: start + rows * perRow};
}
if (typeof module !== "undefined") module.exports = {validate, simulate, estimate};
