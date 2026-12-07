export const madrid = { id: 1, name: "Madrid", country: "España", latitude: 40.42, longitude: -3.7 };
export const lima = { id: 2, name: "Lima", country: "Perú", latitude: -12.05, longitude: -77.04 };
export const daily = {
  time: Array.from({ length: 7 }, (_, i) => `2026-12-0${i + 1}`),
  weather_code: [0, 1, 2, 3, 45, 48, null],
  temperature_2m_min: [0, 1, 2, 3, 4, 5, null],
  temperature_2m_max: [10, 11, 12, 13, 14, 15, null],
};
