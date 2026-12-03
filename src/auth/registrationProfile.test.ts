import { describe, expect, it } from 'vitest'
import { parseRegistrationProfile, visibleAccountName } from './registrationProfile'
describe('Signup profile details', () => {
  it('normalizes Unicode names and retains only the account display name', () => {
    const legacyInput = { fullName: '  José   Muñoz  ', dateOfBirth: '1998-06-27' }
    expect(parseRegistrationProfile(legacyInput)).toEqual({ fullName: 'José Muñoz' })
    expect(parseRegistrationProfile({ fullName: 'José Muñoz' })).toEqual({ fullName: 'José Muñoz' })
  })
  it.each(['', 'José', '<script> José', 'Nombre ' + 'a'.repeat(121)])('rejects invalid names', fullName => {
    expect(() => parseRegistrationProfile({ fullName })).toThrow()
  })
  it('ignores invalid or unsafe display labels', () => {
    expect(visibleAccountName(null)).toBeUndefined()
    expect(visibleAccountName('<img>')).toBeUndefined()
    expect(visibleAccountName('  Usuario  QA  ')).toBe('Usuario QA')
  })
})
