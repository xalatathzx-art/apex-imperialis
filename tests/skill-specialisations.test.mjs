import test from "node:test";
import assert from "node:assert/strict";
import {
  normaliseName,
  isBaseSpecialisation, groupBySkill, ownedSpecialisation, specialisationTotal, rollSpecialisation
} from "../module/skill-specialisations.js";

const spec = (skill, name, extra = {}) =>
  ({ type: "specialisation", name, system: { skill, advances: 0, restricted: false, ...extra } });

test("names compare without case or stray spaces", () => {
  assert.equal(normaliseName("  Hearing  "), "hearing");
  assert.equal(normaliseName("Lock  Picking"), "lock picking");
});

test("everything from the compendiums is offered, specials included", () => {
  // Whether a character may take one is the GM's call; seeing them all always helps.
  assert.ok(isBaseSpecialisation(spec("awareness", "Sight")));
  assert.ok(isBaseSpecialisation(spec("awareness", "Psyniscience (Restricted)", { restricted: true })));
  assert.ok(isBaseSpecialisation(spec("tech", "Security")));
  assert.ok(isBaseSpecialisation(spec("tech", "Augmetics")));
  assert.ok(isBaseSpecialisation(spec("linguistics", "Forbidden (Any, Restricted)")));

  // Only what cannot be a list entry at all is dropped.
  assert.ok(!isBaseSpecialisation(spec("", "No skill")));
  assert.ok(!isBaseSpecialisation({ type: "talent", name: "X", system: { skill: "awareness" } }));
});

test("the catalogue groups by skill, drops repeats and sorts", () => {
  const groups = groupBySkill([
    spec("awareness", "Hearing"), spec("awareness", "Sight"),
    // The same specialisation arrives from several compendiums.
    spec("awareness", " HEARING "), spec("athletics", "Running"),
    spec("awareness", "Psyniscience", { restricted: true })
  ]);
  assert.deepEqual(groups.awareness, ["Hearing", "Sight"]);
  assert.deepEqual(groups.athletics, ["Running"]);
});

test("an empty catalogue is an empty object, not a crash", () => {
  assert.deepEqual(groupBySkill([]), {});
  assert.deepEqual(groupBySkill(), {});
});

test("a bought specialisation is found on the sheet despite spacing", () => {
  const actor = { items: [{ id: "x", type: "specialisation", name: " Hearing ", system: { skill: "awareness" } }] };
  assert.ok(ownedSpecialisation(actor, "awareness", "hearing"));
  assert.equal(ownedSpecialisation(actor, "awareness", "Sight"), undefined);
  assert.equal(ownedSpecialisation(actor, "intuition", "Hearing"), undefined);
});

test("Dodge display uses the owned specialisation total over base Reflexes", () => {
  const actor = {
    system: { skills: { reflexes: { total: 63 } } },
    items: [{ id: "dodge", type: "specialisation", name: "Dodge", system: { skill: "reflexes", total: 68 } }]
  };
  assert.equal(specialisationTotal(actor, "reflexes", "Dodge"), 68);
});

test("rolling uses the owned item when there is one, so advances count", () => {
  const calls = [];
  const actor = {
    items: [{ id: "x", type: "specialisation", name: "Hearing", system: { skill: "awareness", advances: 2 } }],
    setupSkillTest: arg => { calls.push(arg); return arg; }
  };
  rollSpecialisation(actor, "awareness", "Hearing");
  assert.deepEqual(calls.at(-1), { itemId: "x" });

  // Nothing bought: roll by name, no item needs creating.
  rollSpecialisation(actor, "awareness", "Sight");
  assert.deepEqual(calls.at(-1), { key: "awareness", name: "Sight" });
});
