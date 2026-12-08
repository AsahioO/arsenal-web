/** Formatos de fecha de la interfaz (es-ES, zona horaria del navegador). */
const kickoffFmt = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const dayFmt = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })

/** "dom, 6 dic, 17:30" */
export const formatKickoff = (iso: string) => kickoffFmt.format(new Date(iso))
/** "3 de diciembre de 2026" (fechas de corte: se leen como día civil, sin desfase de zona). */
export const formatDay = (isoDate: string) => dayFmt.format(new Date(`${isoDate}T12:00:00`))
const stampFmt = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
/** "4 de diciembre de 2026, 04:52" (instantes con hora, como la descarga de FPL; zona del navegador). */
export const formatStamp = (iso: string) => stampFmt.format(new Date(iso))
/** Fecha civil o instante: los ISO con hora se muestran con hora local. */
export const formatAsOf = (value: string) => (value.includes('T') ? formatStamp(value) : formatDay(value))
