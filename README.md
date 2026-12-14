# Bingo

Bingo web de 75 bolas hecho con React y Vite. Tiene dos módulos:

- **Cantar** (`#/cantar`): bombo con tablero de los 75 números, modo automático, voz, deshacer, pantalla completa y verificación de tarjetas ganadoras.
- **Tarjetas** (`#/tarjetas`): genera de 1 a 1000 tarjetas únicas, numeradas y listas para imprimir (1, 2, 4 o 6 por hoja, papel Carta o A4).

**Enlace:** https://sebastianpolanco.github.io/bingo/

## Cómo funcionan los lotes

Cada lote de tarjetas tiene un **código** (por ejemplo `K7P2Q`) impreso en todas sus tarjetas. Las tarjetas se generan a partir de ese código, así que el mismo código produce siempre las mismas tarjetas. Por eso no hace falta una base de datos: para verificar un ganador basta con escribir el código y el número de la tarjeta en el módulo **Cantar**.

> ⚠️ Si se cambia la lógica de generación en `src/bingo.js`, los lotes ya impresos dejarán de coincidir.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # versión final en dist/
```

Cada cambio que se sube a la rama `main` se publica solo en GitHub Pages (ver `.github/workflows/deploy.yml`).
