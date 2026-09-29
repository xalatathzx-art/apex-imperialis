export const MODULE_ID = "apex-imperialis";
export const ENVIRONMENT_FLAG = "environment";

/**
 * Погода — подпись, которую ГМ вписывает руками, и цвет для виджета. Никаких
 * пресетов и механики: все показатели ГМ выставляет и отыгрывает сам.
 */

const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || 0));

export function normaliseEnvironment(value = {}) {
  return {
    weather: {
      label: String(value.weather?.label ?? value.weather?.customLabel ?? "").slice(0, 80),
      tone: String(value.weather?.tone ?? value.weather?.customTone ?? "").slice(0, 30)
    },
    temperature: clamp(value.temperature ?? 20, -273, 1000),
    gravity: Math.max(0, Number(value.gravity ?? 1) || 0),
    radiation: clamp(value.radiation ?? 0, 0, 10),
    atmosphere: {
      type: ["normal", "thin", "unbreathable", "toxic", "vacuum"].includes(value.atmosphere?.type) ? value.atmosphere.type : "normal",
      intensity: clamp(value.atmosphere?.intensity ?? 0, 0, 10)
    },
    isolatedFromWeather: Boolean(value.isolatedFromWeather),
    note: String(value.note ?? "").slice(0, 1000)
  };
}

export function environmentForScene(scene) {
  return normaliseEnvironment(scene?.getFlag?.(MODULE_ID, ENVIRONMENT_FLAG) ?? scene?.flags?.[MODULE_ID]?.[ENVIRONMENT_FLAG]);
}
