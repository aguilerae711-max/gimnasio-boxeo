# Gimnasio de boxeo

Ver README.md para arquitectura y comandos. Idioma del código, textos y commits: español.

## Versionado (obligatorio desde v0.2.0)

Todo cambio que llegue a producción queda versionado. Al terminar un cambio:

1. Sube la versión en `package.json` (y `npm i --package-lock-only`): Z para arreglos, Y para funciones nuevas o una fase, X solo para cambios mayores.
2. Agrega su sección `## [X.Y.Z] - AAAA-MM-DD` arriba en `CHANGELOG.md` (Agregado / Cambiado / Corregido), en palabras del usuario.
3. Commit con el cambio y la versión, luego `git tag -a vX.Y.Z -m "<resumen>"`.
4. Publica solo con `npm run publicar` (pide confirmación al usuario antes: toca producción). Nunca con `gcloud run deploy` directo.

Cambios de base de datos: siempre una migración nueva en `db/migrations/` (nunca editar una ya aplicada en Neon).
Para regresar a una versión anterior: `gcloud run services update-traffic gimnasio-boxeo --to-revisions=gimnasio-boxeo-vX-Y-Z=100`. Solo de la v0.20.2 en adelante: las anteriores corren con una cuenta que ya no tiene permisos (y hasta la v0.20.0 traen una falla crítica de Next.js).

## Conexión de seguimiento (`/api/v1`)

- Las versiones nuevas de la app no deben afectarla. Dentro de v1 solo se agregan campos; quitar, renombrar o cambiar el significado de uno sale como v2, con al menos 90 días de convivencia.
- `contrato-v1.json` (resumen) y `contrato-horario-v1.json` (horario), en `src/modules/seguimiento/domain/`, son el contrato: sus pruebas detienen la publicación. No se editan para que pase; solo para campos nuevos.
- Solo lectura. Sin asistencia, sin importes en pesos, sin nombres de clientes. Escribir por ahí requiere permiso expreso de Iván para cada acción.

## Seguridad

- La app usa el usuario `app_gimnasio` (RLS). Toda consulta a tablas con `gimnasio_id` va dentro de `enGimnasio(...)`.
- Las pruebas de `db/` corren como `app_gimnasio`: si una consulta olvida fijar el gimnasio, falla ahí.
- Datos sensibles nuevos: cifrarlos con el puerto `Cifrador`; nunca guardarlos ni auditarlos en claro.
- Nunca reemplazar ni destruir el secreto `clave-datos`.
