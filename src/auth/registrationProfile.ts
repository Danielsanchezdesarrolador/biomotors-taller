/** Profile details are presentation data, never an authorization input. */
export type RegistrationProfile = Readonly<{
  fullName: string
}>
export function visibleAccountName(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const name = value.normalize('NFC').trim().replace(/\s+/g, ' ')
  if (name.length < 2 || name.length > 120 || /[\u0000-\u001f\u007f<>]/.test(name)) return undefined
  return name
}
export function parseRegistrationProfile(input: RegistrationProfile): RegistrationProfile {
  const fullName = visibleAccountName(input.fullName)
  if (!fullName || fullName.split(' ').length < 2)
    throw Error('Ingresa tu nombre y apellido (máximo 120 caracteres).')
  return { fullName }
}
