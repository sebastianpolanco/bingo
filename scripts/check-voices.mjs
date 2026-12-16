import { readFile } from "node:fs/promises";
import catalog from "../src/voice-catalog.json" with { type: "json" };

const clips = [...Array.from({ length: 75 }, (_, i) => String(i + 1)), "bingo", "sample"];
let bytes = 0;
for (const voice of catalog.voices) {
  for (const clip of clips) {
    const url = new URL(`../public/audio/bingo/${voice.id}/${clip}.mp3`, import.meta.url);
    const file = await readFile(url);
    const mp3 = file[0] === 0xff && (file[1] & 0xe0) === 0xe0;
    const id3 = file.subarray(0, 3).toString() === "ID3";
    if (file.length < 1000 || (!mp3 && !id3)) throw new Error(`Audio inválido: ${url.pathname}`);
    bytes += file.length;
  }
}
console.log(`${catalog.voices.length * clips.length} audios verificados (${(bytes / 1024 / 1024).toFixed(2)} MB).`);
