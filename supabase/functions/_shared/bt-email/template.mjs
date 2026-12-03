const labels = {
  quote: ['Cotización', 'Adjuntamos la cotización solicitada para tu vehículo.'],
  report: ['Informe de ejecución', 'Adjuntamos el informe original de los trabajos registrados.'],
  handover: ['Constancia de entrega', 'Adjuntamos la constancia original registrada por el taller.'],
  registration: ['Registro recibido', 'El taller recibió tus antecedentes. La revisión está pendiente.'],
}
const escape = value => value.replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]))
const plain = (value, max) => {
  if (typeof value !== 'string' || !value.trim() || value.length > max || /[\x00-\x1f\x7f]/.test(value))
    throw Error('EMAIL_TEMPLATE_INPUT')
  return value.trim()
}

export function template(kind, workshop, name) {
  if (!Object.hasOwn(labels, kind)) throw Error('EMAIL_KIND')
  const [title, message] = labels[kind]
  const brand = plain(workshop, 120)
  const greeting = kind === 'registration' ? 'Hola' : 'Hola, ' + plain(name, 120)
  const note = kind === 'registration'
    ? 'El registro no confirma una cita ni la incorporación de tus datos.'
    : 'Conserva el PDF adjunto para consultar el documento original.'
  return {
    subject: title + ' · ' + brand,
    text: [greeting, message, note, brand, 'Gestionado con ByteTorque'].join('\n\n'),
    html: `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head><body style="margin:0;background:#edf3fb;color:#10284b;font-family:Arial,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background:#fff;border:1px solid #d7e3f7;border-radius:16px;overflow:hidden"><tr><td style="padding:24px;background:#061c39;color:#fff;font-size:18px;font-weight:bold">${escape(brand)}</td></tr><tr><td style="padding:28px;border-top:4px solid #0469f6"><h1 style="margin:0 0 20px;font-size:26px">${title}</h1><p>${escape(greeting)}</p><p style="line-height:1.6">${message}</p><p style="font-size:14px;line-height:1.6;color:#36547d">${note}</p></td></tr><tr><td style="padding:18px 28px;background:#edf5ff;font-size:13px;color:#36547d">Gestionado con <strong style="color:#0654b0">ByteTorque</strong></td></tr></table></td></tr></table></body></html>`,
  }
}
