# Bingo

Bingo web de 75 bolas hecho con React, Vite y Firebase.

**Enlace:** https://bingo-175fa.web.app

## Módulos

- **Cantar** (`#/cantar`): bombo con tablero de los 75 números, modo automático, voz, deshacer, pantalla completa y verificación de tarjetas ganadoras.
- **Tarjetas** (`#/tarjetas`): genera de 1 a 1000 tarjetas únicas, numeradas y listas para imprimir (1, 2, 4 o 6 por hoja, papel Carta o A4).
- **Ver partida** (`#/ver/<id>`): vista en vivo, de solo lectura, para los espectadores.

## Partida en vivo

Quien canta inicia sesión con correo y contraseña y la partida se transmite sola. Cada bola se guarda en Firestore y los espectadores la ven en tiempo real con el enlace del botón **🔗 Enlace para ver**.

- Las cuentas de quienes cantan se crean en la consola de Firebase: **Authentication → Usuarios → Agregar usuario**. La app no permite registrarse.
- Cada anfitrión tiene una partida: `games/{uid}`. Las reglas de [`firestore.rules`](firestore.rules) dejan que cualquiera la vea, pero solo su anfitrión la modifica, y únicamente con datos válidos.
- Sin iniciar sesión solo se puede ver una partida con su enlace; Cantar y Tarjetas piden iniciar sesión.

## Cómo funcionan los lotes

Cada lote de tarjetas tiene un **código** (por ejemplo `K7P2Q`) impreso en todas sus tarjetas. Las tarjetas se generan a partir de ese código, así que el mismo código produce siempre las mismas tarjetas. Para verificar un ganador basta con escribir el código y el número de la tarjeta.

> ⚠️ Si se cambia la lógica de generación en `src/bingo.js`, los lotes ya impresos dejarán de coincidir.

## Voz natural en español latino

En **⚙ Elegir voz** puedes escuchar y seleccionar las dos voces neuronales incluidas:

- **Salomé**, femenina de Colombia, predeterminada.
- **Jorge**, masculina de México.

Cada voz tiene audios para las 75 bolas, «¡Bingo!» y la muestra del selector. Los MP3 se sirven desde el mismo sitio: no requieren claves ni llamadas a un servicio de síntesis durante la partida. Se descargan al reproducirlos y el navegador puede reutilizar su caché; una primera reproducción necesita conexión. Los 154 archivos ocupan aproximadamente 2,2 MB en total.

La selección y la velocidad se guardan en este dispositivo. Al actualizar desde la versión anterior se activa Salomé y se conserva tu velocidad; las voces del navegador siguen disponibles en el selector. El modo automático espera a que termine cada anuncio si el intervalo elegido es demasiado corto. Al apagar la voz o salir del módulo se detiene la reproducción. En la vista de espectadores hay que activar **Cantar en voz alta**; si el navegador bloquea el sonido se muestra **Activar audio**.

Los archivos ya están en `public/audio/bingo/`, por lo que basta con compilar y publicar la app como siempre. `npm run build` comprueba que estén los 154 MP3 antes de compilar; `npm test` verifica selección, reproducción, cancelación y manejo de errores.

Para regenerarlos (opcional, requiere Python y conexión):

```bash
python -m pip install -r scripts/requirements-voices.txt
python scripts/generate-voices.py
# Solo una voz, o reemplazar los audios existentes:
python scripts/generate-voices.py --voice salome-v1 --force
```

El generador usa [edge-tts](https://github.com/rany2/edge-tts), un cliente comunitario del servicio de lectura de Microsoft Edge. Se utiliza únicamente para crear los archivos; la app publicada no depende de ese servicio. Las voces están documentadas en el [catálogo de Microsoft](https://learn.microsoft.com/azure/ai-services/speech-service/language-support?tabs=text-to-speech). Los textos y perfiles se definen en `src/voice-catalog.json` y `scripts/generate-voices.py`. Si cambias los audios al publicar una nueva versión, cambia también su `id` (por ejemplo, `salome-v2`), porque sus rutas tienen caché de larga duración.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # versión final en dist/
npm run deploy   # compila y publica en Firebase Hosting
```

Para publicar hace falta la herramienta de Firebase (`npm install -g firebase-tools`) con sesión iniciada en una cuenta con acceso al proyecto `bingo-175fa`.

Para subir solo cambios en las reglas de seguridad:

```bash
firebase deploy --only firestore:rules
```
