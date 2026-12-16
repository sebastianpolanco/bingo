"""Genera los MP3 del bingo una sola vez; la app reproduce los archivos locales.

python -m pip install -r scripts/requirements-voices.txt
python scripts/generate-voices.py
"""

import argparse
import asyncio
import json
from pathlib import Path

import edge_tts
from mutagen import MutagenError
from mutagen.mp3 import MP3

ROOT = Path(__file__).resolve().parents[1]
CATALOG = json.loads((ROOT / "src/voice-catalog.json").read_text(encoding="utf-8"))
OUTPUT = ROOT / "public/audio/bingo"
LETTERS = ("Be", "I", "Ene", "Ge", "O")
SMALL = (
    "cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve",
    "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete",
    "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidós", "veintitrés",
    "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve",
)
TENS = ("", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta")


def number_word(n):
    if n < len(SMALL):
        return SMALL[n]
    return TENS[n // 10] + (f" y {SMALL[n % 10]}" if n % 10 else "")


def phrases():
    return {
        **{str(n): f"{LETTERS[(n - 1) // 15]}, {number_word(n)}." for n in range(1, 76)},
        "bingo": "¡Bingo!",
        "sample": CATALOG["sample"],
    }


def valid_audio(path):
    try:
        return path.stat().st_size > 1000 and MP3(path).info.length > 0.3
    except (OSError, ValueError, MutagenError):
        return False


async def generate(voice, clip, text, force):
    target = OUTPUT / voice["id"] / f"{clip}.mp3"
    if not force and valid_audio(target):
        return
    target.parent.mkdir(parents=True, exist_ok=True)
    temporary = target.with_suffix(".part.mp3")
    for attempt in range(3):
        try:
            await edge_tts.Communicate(text, voice["neuralVoice"]).save(str(temporary))
            if not valid_audio(temporary):
                raise ValueError(f"Audio inválido: {target.name}")
            temporary.replace(target)
            print(f"{voice['name']}: {clip}", flush=True)
            return
        except Exception:
            temporary.unlink(missing_ok=True)
            if attempt == 2:
                raise
            await asyncio.sleep(2 ** attempt)


async def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--voice", choices=[v["id"] for v in CATALOG["voices"]])
    parser.add_argument("--force", action="store_true", help="Regenerar los archivos existentes")
    args = parser.parse_args()
    for voice in CATALOG["voices"]:
        if args.voice and voice["id"] != args.voice:
            continue
        # Peticiones secuenciales para no saturar el servicio de generación.
        for clip, text in phrases().items():
            await generate(voice, clip, text, args.force)
    print("Audios listos.", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
