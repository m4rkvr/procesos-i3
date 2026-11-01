# Despliegue · procesos-i3

Igual que `funcional-i3`: **GitHub privado + Cloudflare Pages**. El sitio
publicado (`https://procesos-i3.pages.dev`) es **público** para quien tenga el
enlace, aunque el repo sea privado. Por eso `build.sh` deja fuera `pruebas/`
y los scripts.

## Qué se publica

HTML + CSS + JS estáticos, sin compilar: `bash build.sh` copia a `dist/`
`index.html`, `css/`, `js/`, `content/`, `vendor/` (MathJax y fuentes) y
`_headers`. Unos 3 MB, casi todo MathJax. Las rutas son de hash
(`#/nivel/n4`): el servidor solo ve `index.html`, no hacen falta reglas de
reescritura.

## 1 · GitHub (una vez)

```
cd procesos-i3
bash pruebas/probar.sh                       # todo en verde antes de publicar
git init -b main
git add -A
git commit -m "procesos-i3: Control 3, cadenas a tiempo continuo"
gh repo create m4rkvr/procesos-i3 --private --source=. --remote=origin --push
```

## 2 · Cloudflare Pages (una vez, en el navegador)

1. <https://dash.cloudflare.com> → **Workers & Pages** (en paneles nuevos,
   bajo *Compute (Workers)*).
2. **Create** → pestaña **Pages** (¡no *Workers*!) → **Connect to Git**.
3. **Darle acceso al repo nuevo**: la app de Cloudflare en GitHub solo ve los
   repos elegidos, así que `procesos-i3` no va a aparecer. *Configure GitHub
   app* (o en GitHub: Settings → Applications → *Cloudflare Workers and Pages*
   → Configure → Repository access) → agregar `m4rkvr/procesos-i3` → Save, y
   volver al panel.
4. Elegir `procesos-i3` → **Begin setup**:

   | Campo | Valor |
   |---|---|
   | Project name | `procesos-i3` (da `procesos-i3.pages.dev`) |
   | Production branch | `main` |
   | Framework preset | **None** |
   | Build command | `bash build.sh` |
   | Build output directory | `dist` |
   | Root directory | (vacío) |
   | Variables de entorno | ninguna |

5. **Save and Deploy.** Al final el log dice `✅ dist/ listo`.

**Pages, no Workers.** Si el log dice `npx wrangler deploy` o la URL termina
en `.workers.dev`, se creó un *Worker*: borrarlo (Settings → Delete) y repetir
desde el paso 2 en la pestaña **Pages**. `wrangler.jsonc` es la red de
seguridad: en ese caso solo sale `dist/`.

## Alternativa sin GitHub: subida directa

```
bash build.sh
npx wrangler login                                   # abre el navegador una vez
npx wrangler pages deploy dist --project-name procesos-i3
```

La primera vez pregunta si crear el proyecto (sí; rama de producción `main`).
Cada actualización es repetir `bash build.sh` y el `pages deploy`.

## 3 · Actualizar (con GitHub)

```
bash pruebas/probar.sh
git add -A && git commit -m "…" && git push
```

Cloudflare vuelve a publicar solo con cada push a `main`.

## 4 · Comprobar lo publicado

Abrir `https://procesos-i3.pages.dev/#/`, `#/mapa`, `#/jefe/j-central`,
`#/arcade/filas`, `#/mapa/mercado` y `#/jefe/j-bloques`. Archivo por archivo contra `dist/`:

```
bash build.sh
U=https://procesos-i3.pages.dev
cd dist && find . -type f ! -name _headers | while read f; do
  rel=${f#./}; [ "$rel" = index.html ] && url="$U/" || url="$U/$rel"
  [ "$(curl -s "$url" | sha256sum | cut -c1-16)" = "$(sha256sum < "$f" | cut -c1-16)" ] || echo "distinto: $rel"
done
```

Cloudflare responde `index.html` para cualquier ruta que no existe: hay que
comparar el **contenido**, no el código 200.

## Dos cosas que saber

- **La partida no viaja.** Se guarda en el `localStorage` de cada navegador y
  de cada dirección: lo jugado en `127.0.0.1:8794` no aparece en
  `procesos-i3.pages.dev`, ni lo del computador en el teléfono.
- **Lo publicado es público.** La página reproduce el texto de los apuntes de
  Alegría (cadenas y Poisson), los enunciados de la Ayudantía 10 y el ej. 103
  de Rincón. Si no se quiere dejar abierto,
  Cloudflare **Access** (Zero Trust, gratis hasta 50 usuarios) lo protege con
  un correo: Zero Trust → Access → Applications → *Self-hosted* → dominio
  `procesos-i3.pages.dev` → política «Emails» con los correos permitidos.
