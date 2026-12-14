# Bingo

Bingo web de 75 bolas hecho con React, Vite y Firebase.

**Enlace:** https://bingo-175fa.web.app

## Módulos

- **Cantar** (`#/cantar`): bombo con tablero de los 75 números, modo automático, voz, deshacer, pantalla completa y verificación de tarjetas ganadoras.
- **Tarjetas** (`#/tarjetas`): genera de 1 a 1000 tarjetas únicas, numeradas y listas para imprimir (1, 2, 4 o 6 por hoja, papel Carta o A4).
- **Ver partida** (`#/ver/<id>`): vista en vivo, de solo lectura, para los espectadores.

## Partida en vivo

Quien canta pulsa **📡 Transmitir en vivo** e inicia sesión con correo y contraseña. Cada bola se guarda en Firestore y los espectadores la ven en tiempo real con el enlace del botón **🔗 Enlace para ver**.

- Las cuentas de quienes cantan se crean en la consola de Firebase: **Authentication → Usuarios → Agregar usuario**. La app no permite registrarse.
- Cada anfitrión tiene una partida: `games/{uid}`. Las reglas de [`firestore.rules`](firestore.rules) dejan que cualquiera la vea, pero solo su anfitrión la modifica, y únicamente con datos válidos.
- Sin iniciar sesión solo se puede ver una partida con su enlace; Cantar y Tarjetas piden iniciar sesión.

## Cómo funcionan los lotes

Cada lote de tarjetas tiene un **código** (por ejemplo `K7P2Q`) impreso en todas sus tarjetas. Las tarjetas se generan a partir de ese código, así que el mismo código produce siempre las mismas tarjetas. Para verificar un ganador basta con escribir el código y el número de la tarjeta.

> ⚠️ Si se cambia la lógica de generación en `src/bingo.js`, los lotes ya impresos dejarán de coincidir.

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
