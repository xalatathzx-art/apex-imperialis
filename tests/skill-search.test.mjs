import test from "node:test";
import assert from "node:assert/strict";
import { matchesSkillSearch } from "../module/skill-search.js";

test("skill search matches a skill or specialisation name without case", () => {
  assert.equal(matchesSkillSearch("reflexes", ["Reflexes", "Dodge"]), true);
  assert.equal(matchesSkillSearch("DODGE", ["Reflexes", "Dodge"]), true);
  assert.equal(matchesSkillSearch("pistols", ["Ranged", "Pistols"]), true);
  assert.equal(matchesSkillSearch("tech", ["Reflexes", "Dodge"]), false);
});

test("a typo in a long enough word still matches, a short query does not", () => {
  assert.equal(matchesSkillSearch("reflxes", ["Reflexes", "Dodge"]), true);
  assert.equal(matchesSkillSearch("dodx", ["Reflexes", "Dodge"]), false);
});

test("an empty skill search keeps every row", () => {
  assert.equal(matchesSkillSearch("   ", ["Ranged", "Pistols"]), true);
});
