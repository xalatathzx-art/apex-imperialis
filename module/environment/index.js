import { openEnvironmentApp } from "./environment-app.js";
import { refreshEnvironmentUI, registerEnvironmentWidget } from "./environment-widget.js";

/**
 * Окружение сцены — только показания.
 *
 * Погода, температура, радиация, гравитация и атмосфера — подписи, которые ГМ
 * вписывает руками и отыгрывает сам. На листы и броски они не влияют.
 */
let registered = false;
export function registerEnvironment() {
  if (registered) return;
  registered = true;
  registerEnvironmentWidget();
  Hooks.on("getSceneControlButtons", controls => {
    const token = controls.tokens ?? controls.find?.(control => control.name === "tokens");
    if (!token || !game.user.isGM) return;
    const tool = { name: "navisEnvironment", title: "NAVIS.Environment.Title", icon: "fa-solid fa-cloud-bolt", button: true, onClick: openEnvironmentApp };
    token.tools ??= {};
    Array.isArray(token.tools) ? token.tools.push(tool) : token.tools.navisEnvironment ??= tool;
  });
  Hooks.on("updateScene", () => refreshEnvironmentUI());
}
