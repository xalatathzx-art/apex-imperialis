// The module was published as `navis-apexialis` up to 0.2.0. Worlds built then
// still hold Compendium.navis-apexialis.* UUIDs, so each pack answers to its
// old module id as well.
const ALIASES = {};
for (const pack of ["navis-species", "navis-talents"]) {
  ALIASES[`navis-apexialis.${pack}`] = `apex-imperialis.${pack}`;
}

// game.packs only exists once Foundry has built the compendium collections,
// which happens between the init and setup hooks.
Hooks.once("setup", () => {
  if (typeof game.packs?.get !== "function" || game.packs.get.navisAliased) return;
  const nativeGet = game.packs.get.bind(game.packs);
  // Callers pass {strict: true} to make a miss throw. Look the alias up on a
  // non-strict probe first so the fallback gets its chance, and only let the
  // native call throw when neither name resolves.
  const aliased = function (key, options) {
    const direct = nativeGet(key);
    if (direct) return direct;
    const alias = ALIASES[key];
    if (alias) {
      const fallback = nativeGet(alias);
      if (fallback) return fallback;
    }
    return nativeGet(key, options);
  };
  aliased.navisAliased = true;
  game.packs.get = aliased;
  console.info(`apex-imperialis | ${Object.keys(ALIASES).length} legacy compendium aliases enabled`);
});
