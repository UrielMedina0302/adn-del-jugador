# Guía de seguridad

## Evaluación del proyecto

Este proyecto es una aplicación estática del lado del cliente. No tiene inicio de sesión, cookies de sesión, datos personales ni secretos; el modo predeterminado es mock y guarda resultados solo en el almacenamiento local del navegador. Por eso no conviene añadir autenticación, cookies, CSRF tokens o gestión de contraseñas a la interfaz actual. La protección adecuada es reducir la superficie de ataque del navegador y, al conectar un backend, asegurar la API en el servidor.

Esta guía es una revisión de diseño y configuración, no una prueba de penetración ni una certificación de seguridad.

## Controles existentes

`netlify.toml` ya configura:

- `X-Content-Type-Options: nosniff` para reducir interpretación de archivos con un tipo MIME incorrecto.
- `Referrer-Policy: strict-origin-when-cross-origin` para limitar información de referencia enviada a otros sitios.
- `Permissions-Policy` que deshabilita cámara, micrófono y geolocalización, capacidades que el juego no necesita.

El cliente no contiene credenciales privadas. El contrato de API indica que el servidor debe validar entradas y no confiar en puntuaciones calculadas por el navegador. El fallback mock no sustituye una API real ni crea un ranking compartido.

La interfaz crea sus elementos con APIs del DOM e inserta el contenido variable mediante `textContent`; no usa `innerHTML` ni otros sinks que interpreten cadenas como marcado. Mantener este patrón al agregar preguntas, resultados o datos provenientes de la API ayuda a reducir el riesgo de XSS basado en DOM.

## Recomendaciones por prioridad

### Antes de publicar

1. **Mantener HTTPS.** En Netlify, usar HTTPS y forzar redirección de HTTP a HTTPS. No configurar URLs de API HTTP desde una página HTTPS.
2. **Añadir una Content Security Policy (CSP).** Es la defensa principal recomendada contra la ejecución de scripts no autorizados y la carga de recursos inesperados. Empezar con `Content-Security-Policy-Report-Only` en una URL de preview, revisar los reportes y luego aplicar `Content-Security-Policy` como cabecera en Netlify.
3. **Mantener scripts y estilos propios en archivos externos.** El HTML carga módulos desde el mismo origen, pero el código actual contiene atributos `style` inline y carga Google Fonts desde `fonts.googleapis.com` y `fonts.gstatic.com`. Para una CSP estricta, mover los estilos inline a CSS y servir las fuentes localmente o permitir solo esos dos orígenes. Evitar `unsafe-eval`; no activar `unsafe-inline` en `script-src`.
4. **Preferir fuentes locales.** Si se conservan las fuentes externas, tener en cuenta su disponibilidad y declararlas explícitamente en la CSP. No añadir hosts comodín.
5. **Servir solo la carpeta de la aplicación.** El `publish = "."` de Netlify es correcto si el directorio base del sitio es `adn-del-jugador`; no publicar el directorio padre que contenga otros archivos.

Una política inicial para probar, **no lista para aplicar sin validar** con la versión final del HTML, fuentes y API, podría partir de:

```text
default-src 'self';
base-uri 'self';
object-src 'none';
frame-ancestors 'none';
form-action 'self';
img-src 'self';
font-src 'self' https://fonts.gstatic.com;
style-src 'self' https://fonts.googleapis.com;
script-src 'self';
connect-src 'self' https://<host-api-aprobado>;
upgrade-insecure-requests
```

Reemplazar `<host-api-aprobado>` por el host HTTPS real de la API. Si se conserva el CSS inline actual, la CSP de ejemplo puede bloquear estilos: migrarlos antes de imponer la política. Si se mantienen recursos remotos, permitir únicamente los orígenes que realmente se usan. `frame-ancestors` debe enviarse como cabecera HTTP; no se puede sustituir por una etiqueta `meta`.

### Al conectar el backend

- **Validar todo en el servidor.** Comprobar esquema, tamaños, tipos, IDs de arquetipo permitidos, rangos de puntuación y límites de `limit`. Recalcular el resultado en el servidor si se usa para ranking o decisiones de negocio; el cliente puede alterarse.
- **Configurar CORS con allowlist.** Permitir solo los dominios de producción y preview aprobados. CORS no autentica clientes ni sustituye autorización.
- **Limitar abuso.** Aplicar rate limiting y cuotas en creación de sesiones, guardado de resultados y consultas de ranking. Añadir límites de tamaño y paginación; no devolver información innecesaria.
- **Definir una sesión segura solo si es necesaria.** Para sesiones anónimas, usar identificadores opacos, expiración y validación del lado servidor. No aceptar un `sessionId` como prueba de identidad. Si se agregan cuentas, decidir con el backend cómo autenticar y autorizar; no poner secretos de servidor en JavaScript.
- **Evitar CSRF si no hay cookies.** El flujo actual es anónimo y no usa cookies de autenticación, así que los tokens CSRF no aportan protección hoy. Si más adelante se autentica con cookies, usar `Secure`, `HttpOnly`, `SameSite` y una defensa CSRF adecuada; revisar también CORS con credenciales.
- **Mantener errores mínimos.** No enviar trazas, tokens ni datos internos al cliente. Registrar en servidor solo lo necesario y evitar datos personales.
- **Usar HTTPS y timeouts.** El adaptador cliente ya aplica un timeout; el servidor también necesita límites de ejecución y respuestas consistentes. El fallback mock puede ocultar un fallo de disponibilidad en una demo: monitorizar errores y desactivarlo en producción cuando se requiera persistencia confiable.

### Datos y dependencias

- El mock escribe resultados en `localStorage`, que cualquier script del mismo origen puede leer. No almacenar respuestas sensibles, tokens ni información personal allí. El almacenamiento puede ser manipulado y no debe considerarse confiable.
- Si se agregan datos personales, mostrar un aviso de privacidad y definir retención, borrado y finalidad antes de recolectarlos.
- Mantener pocas dependencias de terceros; actualmente no se requiere un paquete de runtime. Para recursos de terceros, revisar necesidad, origen, licencia y cadena de suministro.
- No guardar contraseñas, tokens ni claves API en el repositorio, archivos `.env` publicados o `API_CONFIG`. Toda configuración enviada al navegador es pública.

## Cabeceras de despliegue

Además de las cabeceras existentes, evaluar:

- **CSP**, primero en modo report-only y después aplicada.
- **`Strict-Transport-Security`**, solo cuando el dominio sirve HTTPS correctamente de forma permanente; configurar `includeSubDomains` o `preload` únicamente si todos los subdominios están preparados.
- **`X-Frame-Options: DENY`** como compatibilidad para navegadores antiguos; CSP `frame-ancestors 'none'` es la política moderna.

No añadir políticas sin comprobar que no rompan fuentes, imágenes, módulos, llamadas a la API, previews de Netlify u otros dominios legítimos.

## Checklist de revisión

- [ ] Confirmar que el directorio publicado de Netlify contiene únicamente este proyecto.
- [ ] Verificar HTTPS, redirección HTTPS y ausencia de recursos mixtos.
- [ ] Probar CSP en modo report-only y revisar violaciones antes de aplicarla.
- [ ] Confirmar que recursos externos se limitan a hosts necesarios y conocidos.
- [ ] Comprobar que no hay secretos ni datos personales en el bundle, historial Git o almacenamiento mock.
- [ ] Probar CORS, validación, rate limiting, límites de payload y errores con el backend.
- [ ] Verificar que cambiar las respuestas o puntuaciones en el navegador no permite manipular resultados aceptados por el servidor.
- [ ] Revisar de nuevo las cabeceras y políticas cuando se introduzcan cuentas, analítica, pagos o nuevos servicios.

## Referencias

- [OWASP Cheat Sheet: Content Security Policy](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html)
- [OWASP Cheat Sheet: REST Security](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
- [OWASP API Security Top 10](https://owasp.org/API-Security/)
