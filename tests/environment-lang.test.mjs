import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  temperatureReadout, radiationReadout, gravityReadout, atmosphereReadout
} from "../module/environment/environment-readout.js";

const EN = JSON.parse(fs.readFileSync(new URL("../lang/en.json", import.meta.url), "utf8"));

function requireKey(key) {
  assert.ok(key in EN, `en.json is missing ${key}`);
  assert.ok(String(EN[key]).trim(), `en.json has an empty ${key}`);
}

test("every readout label the UI renders exists", () => {
  for (const celsius of [-60, -35, -25, -12, -5, 0, 5, 9, 20, 31, 35, 45, 55, 70]) {
    requireKey(temperatureReadout(celsius).labelKey);
  }
  for (let level = 0; level <= 10; level++) requireKey(radiationReadout(level).labelKey);
  for (const g of [0, 0.3, 0.6, 0.9, 1, 1.5, 3]) requireKey(gravityReadout(g).labelKey);
  for (const type of ["normal", "thin", "unbreathable", "toxic", "vacuum"]) {
    requireKey(atmosphereReadout({ type, intensity: 5 }).labelKey);
  }
  for (const key of ["WeatherLabel", "WeatherPlaceholder", "WeatherTone", "WeatherUnset",
    "RadiationUnit", "WidgetTemperature", "WidgetGravity", "WidgetRadiation", "WidgetAtmosphere"]) {
    requireKey(`NAVIS.Environment.${key}`);
  }
});

test("the settings window only localizes keys that exist", () => {
  const template = fs.readFileSync(new URL("../templates/apps/environment.hbs", import.meta.url), "utf8");
  const keys = [...template.matchAll(/localize "([^"]+)"/g)].map(match => match[1]);
  assert.ok(keys.length > 8, "expected the window to localize its labels");
  for (const key of keys) requireKey(key);
});

test("no flat key is also a branch of another key", () => {
  // Foundry разворачивает "a.b.c" в дерево: строка не может быть и веткой,
  // иначе вся ветка перестаёт резолвиться.
  const keys = Object.keys(EN);
  for (const key of keys) {
    const branch = keys.find(other => other !== key && other.startsWith(`${key}.`));
    assert.equal(branch, undefined,
      `en.json: "${key}" is a string but "${branch}" needs it to be an object`);
  }
});

test("the environment is display only", () => {
  const dir = new URL("../module/environment/", import.meta.url);
  const files = fs.readdirSync(dir);
  assert.deepEqual(files.sort(), [
    "environment-app.js", "environment-data.js", "environment-readout.js",
    "environment-widget.js", "index.js", "widget-dock.js"
  ]);
  const source = files.map(file => fs.readFileSync(new URL(file, dir), "utf8")).join(" ");
  for (const banned of ["setupSkillTest", "applyDamage", "addCondition", "updateWorldTime",
                        "computeFields", "libWrapper", "createEmbeddedDocuments", "effectScripts"]) {
    assert.ok(!source.includes(banned), `${banned} should stay out of the environment module`);
  }
});
