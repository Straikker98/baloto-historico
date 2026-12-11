const formato = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const fechaLarga = (iso) => formato.format(new Date(iso));

const conDia = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

export const fechaConDia = (iso) => conDia.format(new Date(iso));
