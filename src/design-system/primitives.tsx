import type {ButtonHTMLAttributes,HTMLAttributes,ReactNode} from 'react'
/** Native semantics and class passthrough. These primitives never infer permissions. */
export function Button({variant,className,...props}:ButtonHTMLAttributes<HTMLButtonElement>&{variant?:'primary'|'plain'}){
 const name=[variant==='primary'?'rp-primary':'',className].filter(Boolean).join(' ')
 return <button {...props} {...(name?{className:name}:{})}/>
}
export function Surface({as:Tag='section',...props}:HTMLAttributes<HTMLElement>&{as?:'section'|'article'|'div'}){return <Tag {...props}/>}
export function StatusMessage(props:HTMLAttributes<HTMLParagraphElement>){return <p role="status" {...props}/>}
export function SectionHeading({children,...props}:HTMLAttributes<HTMLHeadingElement>&{children:ReactNode}){return <h2 {...props}>{children}</h2>}
