/**
 * Apex Imperialis — entry point.
 *
 * Everything here extends the impmal system config rather than replacing any of
 * it, so the module layers cleanly over a stock install and over impmal-core.
 */

import { registerHorde } from "./horde/index.js";
import { registerEnvironment } from "./environment/index.js";
import { registerSheetBars } from "./sheet-bars.js";
import { registerRetarget } from "./retarget.js";
import { registerSkin } from "./skin.js";
import { registerSpeciesModel, registerSpeciesSheet } from "./species/index.js";

Hooks.once("init", () => {
  registerSkin();
  registerEnvironment();
  registerSheetBars();
  registerSpeciesModel();
});

// The horde patch wraps a method on impmal's own actor data model, so it has to
// wait until the system has put that model into CONFIG — which impmal does from
// its own init hook, and module order decides whether that lands before ours.
// `setup` is the first moment it is certainly there, and still early enough that
// no attack can have resolved.
Hooks.once("setup", () => {
  if (game.system.id !== "impmal") return;
  registerHorde();
  registerRetarget();
});

Hooks.once("ready", () => {
  // Foundry fills CONFIG.Item.sheetClasses after the setup hook, and the Species
  // sheet is built on top of one of impmal's, so this cannot run any earlier.
  registerSpeciesSheet();

  // Both modules ship the same talents under different ids, so running them
  // together means every one of them appears twice.
  if (game.modules.get("impmal-malexp")?.active) {
    ui.notifications.warn(
      "Apex Imperialis already contains the talents from impmal-malexp. " +
      "Disable impmal-malexp to avoid duplicate compendium entries.",
      { permanent: true }
    );
  }
});
