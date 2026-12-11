const formato = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const fechaLarga = (iso) => formato.format(new Date(iso));
