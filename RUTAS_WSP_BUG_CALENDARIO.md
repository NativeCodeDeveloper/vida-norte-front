# Mapa de recordatorios desde el calendario

## Alcance y entrada

La página `src/app/dashboard/calendario/page.jsx` administra las reservas del calendario. Usa `NEXT_PUBLIC_API_URL` para consultas y operaciones de reservas, pero no llama directamente a un endpoint de envío de recordatorios. El envío manual aparece en el panel `src/Componentes/AppointmentDrawer.jsx`, mediante `src/Componentes/RecordatorioPaciente.jsx`.

```text
calendario/page.jsx
  └─ AppointmentDrawer
       └─ RecordatorioPaciente (si existe email o teléfono)
```

En vista de reserva, el drawer entrega `reserva.email`, `reserva.telefono` y `reserva.nombreProfesional`. En edición entrega los valores de `popupForm` y del borrador de selección. El componente solicita los datos de la empresa con `GET ${NEXT_PUBLIC_API_URL}/datosempresa/seleccionartodos`, para construir el asunto y el mensaje con el nombre, contacto y dirección de la clínica.

## Recordatorio manual por WhatsApp

1. `RecordatorioPaciente` normaliza el teléfono con `normalizarTelefonoChile(telefono)` desde `src/lib/telefonoChile.js`.
2. Construye el texto con el asunto en negrita y el mensaje editable: `*${asunto}*\n\n${mensaje}`.
3. Codifica el texto con `encodeURIComponent` y abre `https://wa.me/<numero>?text=<texto>` en otra pestaña.
4. WhatsApp Web o la aplicación abre la conversación preparada. El backend no recibe esta acción y el sistema no confirma el envío; la persona debe pulsar enviar en WhatsApp.

```text
RecordatorioPaciente.enviarPorWhatsapp
  ├─ normalizarTelefonoChile(telefono)
  ├─ crear URL wa.me con texto precargado
  └─ window.open → envío manual por la persona usuaria
```

Este botón no usa una API de WhatsApp ni Twilio. El backend tiene un servicio separado en `back/services/notificacionWhatsApp.js`, pero no participa en el botón manual del calendario.

## Recordatorio manual por correo

```text
RecordatorioPaciente.enviarPorCorreo
  └─ POST ${NEXT_PUBLIC_API_URL}/correo/seguimiento
       └─ back/app.js monta /correo → correosRoutes.post('/seguimiento')
            └─ CorreosAutomaticosController.enviarSeguimiento
                 └─ Brevo API: POST https://api.brevo.com/v3/smtp/email
```

El frontend envía JSON `{ asunto, email, mensaje }`. El backend valida esos campos y requiere `BREVO_API_KEY`, `CORREO_REMITENTE` y `contactoEmail` de la configuración de empresa. Envía al correo del paciente y configura el correo de la empresa como `replyTo`. Si Brevo acepta, el backend responde `{ message: true }` y el frontend muestra confirmación. Los errores HTTP o una respuesta negativa se muestran como error.

## Recordatorios automáticos: flujo independiente

El backend contiene otro mecanismo en `back/services/notificacionPreviaDia.js`. Su comentario describe recordatorios automáticos por correo a 12 y 6 horas, y por WhatsApp a 12, 6 y 1 hora antes de la cita. El correo utiliza Brevo; WhatsApp delega en `notificacionAgendamiento` desde `back/services/notificacionWhatsApp.js`.

El disparador expuesto en `back/app.js` es `GET /recordatorios/ejecutar`, protegido con la cabecera `x-api-key` (`TEST_API_KEY`) y pensado para una llamada externa tipo cron. No se encontró una llamada a esta ruta desde `calendario/page.jsx`.

## Diferencia clave

| Canal / flujo | Disparador desde calendario | Transporte | Confirmación |
|---|---|---|---|
| WhatsApp manual | Botón de `RecordatorioPaciente` | Enlace `wa.me` con texto precargado | Manual en WhatsApp; sin respuesta del backend |
| Correo manual | Botón de `RecordatorioPaciente` | `POST /correo/seguimiento`, backend → Brevo | Backend devuelve `message: true` cuando Brevo acepta |
| Recordatorio automático | Cron o llamada externa a `GET /recordatorios/ejecutar` | Brevo y servicio WhatsApp del backend | Se ejecuta en el servicio automático; no depende de la acción del calendario |

## Archivos revisados

- `src/app/dashboard/calendario/page.jsx`
- `src/Componentes/AppointmentDrawer.jsx`
- `src/Componentes/RecordatorioPaciente.jsx`
- `src/lib/telefonoChile.js`
- `../back/app.js`
- `../back/view/correosRoutes.js`
- `../back/controller/CorreosAutomaticosController.js`
- `../back/services/notificacionPreviaDia.js`
- `../back/services/notificacionWhatsApp.js`
