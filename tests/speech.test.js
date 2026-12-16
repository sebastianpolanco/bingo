import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import {
  availableVoices, ballPhrase, getSpeechStatus, loadVoiceSettings, pickVoice,
  recordedClip, retrySpeech, saveVoiceSettings, speak, stopSpeech, VOICE_SAMPLE,
} from "../src/speech.js";

const values = new Map();
globalThis.localStorage = {
  getItem: key => values.get(key) ?? null,
  setItem: (key, value) => values.set(key, value),
};
let player;
globalThis.Audio = class {
  constructor() { player = this; }
  play() {
    const error = this.nextError;
    this.nextError = null;
    return error ? Promise.reject(error) : Promise.resolve();
  }
  pause() { this.paused = true; }
};
globalThis.SpeechSynthesisUtterance = class {
  constructor(text) { this.text = text; }
};
const browserVoice = { name: "Voz Colombia", lang: "es-CO", voiceURI: "browser:co", localService: true };
let browserVoices;
let utterances;
const synth = {
  getVoices: () => browserVoices,
  cancel() {},
  speak(utterance) { utterances.push(utterance); },
};
const flush = () => new Promise(resolve => setImmediate(resolve));

beforeEach(() => {
  globalThis.window = { speechSynthesis: synth };
  browserVoices = [browserVoice];
  utterances = [];
  values.clear();
  if (player) player.nextError = null;
  stopSpeech();
});

test("ofrece las voces incluidas sin voces del navegador", () => {
  delete window.speechSynthesis;
  assert.equal(availableVoices().length, 2);
  assert.equal(pickVoice(null).lang, "es-CO");
  assert.equal(pickVoice("voz-que-ya-no-existe").voiceURI, "bingo:salome-v1");
});

test("conserva elecciones previas y valida la configuración guardada", () => {
  saveVoiceSettings({ voiceURI: "browser:co", rate: 0.9 });
  assert.equal(pickVoice(loadVoiceSettings().voiceURI), browserVoice);
  assert.equal(loadVoiceSettings().rate, 0.9);
  for (const value of ["null", "{", '"texto"', '{"rate":20,"voiceURI":123}']) {
    values.set("bingo-voz-v2", value);
    assert.deepEqual(loadVoiceSettings(), { voiceURI: null, rate: 1 });
  }
});

test("al actualizar adopta Salomé y conserva la velocidad anterior", () => {
  values.set("bingo-voz-v1", JSON.stringify({ voiceURI: "browser:co", rate: 0.85 }));
  assert.deepEqual(loadVoiceSettings(), { voiceURI: null, rate: 0.85 });
  assert.equal(pickVoice(loadVoiceSettings().voiceURI).voiceURI, "bingo:salome-v1");
});

test("las 75 bolas tienen clip y se rechazan letras o números incorrectos", () => {
  for (let n = 1; n <= 75; n++) {
    const letter = n <= 15 ? "B" : n <= 30 ? "I" : n <= 45 ? "N" : n <= 60 ? "G" : "O";
    assert.equal(recordedClip(ballPhrase(letter, n)), String(n));
  }
  for (const text of ["be... 16", "i... 15", "o... 76", "be... 0", "be... 1.5"]) {
    assert.equal(recordedClip(text), null);
  }
  assert.equal(recordedClip(VOICE_SAMPLE), "sample");
  assert.equal(recordedClip("¡Bingo!"), "bingo");
});

test("reproduce la voz elegida con velocidad y tono conservado", () => {
  speak(ballPhrase("O", 75), { voiceURI: "bingo:jorge-v1", rate: 0.8 });
  assert.equal(player.src, "/audio/bingo/jorge-v1/75.mp3");
  assert.equal(player.playbackRate, 0.8);
  assert.equal(player.preservesPitch, true);
  assert.equal(getSpeechStatus().speaking, true);
  player.onended();
  assert.equal(getSpeechStatus().speaking, false);
});

test("una bola anterior no puede detener ni reemplazar un anuncio nuevo", async () => {
  speak(ballPhrase("B", 7));
  const oldEnd = player.onended;
  const oldError = player.onerror;
  speak("¡Bingo!");
  oldEnd();
  oldError(new Error("Error tardío"));
  await flush();
  assert.equal(getSpeechStatus().speaking, true);
  assert.equal(player.src, "/audio/bingo/salome-v1/bingo.mp3");
  assert.equal(utterances.length, 0);
  stopSpeech();
  assert.equal(getSpeechStatus().speaking, false);
  assert.equal(player.onended, null);
});

test("un fallo pasajero del MP3 se reintenta sin cambiar de voz", async () => {
  speak(ballPhrase("B", 7));
  player.onerror(new Error("Corte de red"));
  await flush();
  assert.equal(utterances.length, 0);
  assert.equal(getSpeechStatus().message, "");
  assert.equal(getSpeechStatus().speaking, true);
  player.onended();
  assert.equal(getSpeechStatus().speaking, false);
  assert.equal(player.onerror, null);
});

test("una interrupción del navegador (AbortError) no cambia de voz", async () => {
  speak("¡Bingo!"); // crea el reproductor
  stopSpeech();
  player.nextError = Object.assign(new Error("Interrumpido"), { name: "AbortError" });
  speak(ballPhrase("N", 40));
  await flush();
  assert.equal(utterances.length, 0);
  assert.equal(getSpeechStatus().speaking, true);
  assert.equal(player.src, "/audio/bingo/salome-v1/40.mp3");
});

test("un MP3 que falla dos veces usa una voz del dispositivo y avisa", () => {
  speak(ballPhrase("B", 7));
  player.onerror(new Error("No se pudo descargar"));
  player.onerror(new Error("No se pudo descargar"));
  assert.equal(utterances.length, 1);
  assert.equal(utterances[0].text, "be... 7");
  assert.match(getSpeechStatus().message, /voz del dispositivo/);
  utterances[0].onend();
  assert.equal(getSpeechStatus().speaking, false);
});

test("el bloqueo de reproducción permite reintentar el mismo anuncio", async () => {
  speak("¡Bingo!"); // crea el reproductor
  stopSpeech();
  player.nextError = Object.assign(new Error("Gesto requerido"), { name: "NotAllowedError" });
  speak(ballPhrase("G", 54));
  await flush();
  assert.equal(getSpeechStatus().blocked, true);
  assert.equal(getSpeechStatus().speaking, false);
  assert.equal(utterances.length, 0);
  retrySpeech();
  await flush();
  assert.equal(player.src, "/audio/bingo/salome-v1/54.mp3");
  assert.equal(getSpeechStatus().speaking, true);
  assert.equal(getSpeechStatus().blocked, false);
});

test("avisa y termina cuando no hay audio ni voz alternativa", () => {
  browserVoices = [];
  speak("¡Bingo!");
  player.onerror(new Error("Sin conexión"));
  player.onerror(new Error("Sin conexión"));
  assert.equal(getSpeechStatus().speaking, false);
  assert.match(getSpeechStatus().message, /no hay otra voz en español/);
});

test("una voz del navegador elegida sigue funcionando", () => {
  speak(ballPhrase("N", 36), { voiceURI: "browser:co", rate: 1.1 });
  assert.equal(utterances.length, 1);
  assert.equal(utterances[0].voice, browserVoice);
  assert.equal(utterances[0].rate, 1.1);
  utterances[0].onend();
  assert.equal(getSpeechStatus().speaking, false);
});
