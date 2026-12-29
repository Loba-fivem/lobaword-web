export const brand = {
  name: "LOBAWORD",
  tagline: "SCRIPTS PARA TU CIUDAD",
  accent: "#21a366",
  assets: {
    logo: "/brand/lobaword-logo.png",
    banner: "/brand/Banner.png",
    bannerGif: "/brand/Banner_Gif_01.gif",
    motionGif: "/brand/gif_01.gif",
    perfil: "/brand/lobaword-icon.png",
    heroBg: "/brand/fivem-hero.jpg",
    cityBg: "/brand/fivem-city.jpg",
  },
} as const;

/** Fallbacks sin repetir el logo de marca en cada card */
export const demoArt = [
  brand.assets.heroBg,
  brand.assets.cityBg,
  brand.assets.bannerGif,
  brand.assets.heroBg,
  brand.assets.cityBg,
];

export function artForIndex(index: number) {
  return demoArt[index % demoArt.length];
}

export function localizeCategoryName(name: string) {
  const translations: Record<string, string> = {
    packages: "Paquetes",
    package: "Paquete",
    illegal: "Ilegales",
    illegals: "Ilegales",
    scripts: "Scripts",
    character: "Personajes",
    characters: "Personajes",
    tools: "Herramientas",
    tool: "Herramientas",
    vehicles: "Vehículos",
    vehicle: "Vehículos",
    jobs: "Trabajos",
    job: "Trabajos",
    maps: "Mapas",
    map: "Mapas",
    mlos: "Mapas y MLOs",
  };
  return translations[name.trim().toLowerCase()] || name;
}
