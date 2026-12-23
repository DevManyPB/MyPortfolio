# DevManyPB portfolio

My Roblox work: code, UI and animation.

**Live site:** https://devmanypb.github.io/MyPortfolio/
**Hire me:** `.devmany` on Discord

[![Steal A Ragdoll and BOAT](img/compartir.jpg)](https://devmanypb.github.io/MyPortfolio/)

- [Steal A Ragdoll](https://www.roblox.com/games/117030245660085/Steal-A-Ragdoll): steal eggs, outrun the guardian and hatch ragdolls. I made all of it.
- [BOAT](https://www.roblox.com/games/130507637246083/BOAT): my own fishing game, with 36 fish and 4 zones.
- [SyncRbx](https://github.com/DevManyPB/syncrbx): keeps VS Code and Roblox Studio in sync. Open source.

The site is plain HTML, CSS and JavaScript. No build step and no libraries.

---

## Cómo cambiar cosas

| Quiero cambiar... | Dónde |
| --- | --- |
| Un texto | `index.html`. Cada texto va dos veces: `class="en"` (inglés) y `class="es"` (español). |
| Las visitas de un juego | Busca `27,000` y `27.000`, o `17,000` y `17.000`, en `index.html`. |
| Una foto | En `img/`. Cada una está en `.avif` (la que ve casi todo el mundo) y en `.webp` (para navegadores antiguos): cambia las dos y deja los mismos nombres. Las que acaban en un número, como `-800`, son la misma foto a ese ancho. |
| Un vídeo | En `video/`. Cada uno está en `-av1.mp4` (pesa menos) y en `.mp4` (respaldo), y los de `ragdoll` y `boat` tienen además su versión `-movil`. Su imagen fija está en `img/` con el mismo nombre (las de `ragdoll` y `boat` acaban en `-juego`). |
| Los colores y el diseño | Dentro de `index.html`, en `<style>`. Los colores son las primeras líneas. Va ahí, y no en un archivo aparte, para que la página abra antes. |
| Una animación | Las que van en bucle están en `<style>`, en "animaciones". Las que responden a algo (bajar, tocar, pasar el ratón) están en `js/main.js`, numeradas. |
| Si dejo de aceptar encargos | Busca `commissions` y `encargos` en `index.html`. |

Para verla en tu PC, abre `index.html` en el navegador. Al subir los cambios a `main`, GitHub la publica en uno o dos minutos.
