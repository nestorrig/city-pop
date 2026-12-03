export const MODELS = {
  monitor: "/models/macintosh_128k.glb",
  can: "/models/coca_cola_soda_can.glb",
  floppy: "/models/floppy_disk_3.5.glb",
  bot: "/models/tamagotchi_pet_sailor_moon.glb",
}

export const TRACKS = [
  "fondo.mp3",
  "Just A Joke.mp3",
  "山下達郎「SPARKLE」Music Video (2023).mp3",
].map((file) => `/audio/${encodeURIComponent(file)}`)
