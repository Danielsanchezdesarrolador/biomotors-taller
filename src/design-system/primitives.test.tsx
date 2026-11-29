import {describe,it,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {Button,Surface,StatusMessage,SectionHeading} from './primitives'
import {resolveTokens} from './tokens'
describe('R2 native primitives',()=>{
 it('keeps implicit form submission and disabled native semantics',()=>{expect(renderToStaticMarkup(<Button className="rp-primary" disabled>Crear</Button>)).toBe('<button disabled="" class="rp-primary">Crear</button>')})
 it('does not invent enabled state or permissions for a button',()=>{expect(renderToStaticMarkup(<Button type="button" aria-label="Sintético" disabled={false}/>)).toBe('<button type="button" aria-label="Sintético"></button>')})
 it('does not add wrappers or styling to existing surfaces/status/headings',()=>{expect(renderToStaticMarkup(<Surface as="section" className="dashboard-card"><SectionHeading>Mi taller</SectionHeading><StatusMessage>Esperando</StatusMessage></Surface>)).toBe('<section class="dashboard-card"><h2>Mi taller</h2><p role="status">Esperando</p></section>')})
 it('resolves semantic tokens through injection without browser globals or duplicate values',()=>{const tokens=resolveTokens(key=>' '+key+' ');expect(tokens.blue).toBe('--bt-blue');expect(tokens.shadowRefined).toBe('--bt-shadow-refined')})
})
