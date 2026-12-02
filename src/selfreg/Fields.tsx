import { fieldNames, labels, type Fields } from './contracts'

type Props = { value:Fields; change:(fields:Fields)=>void; disabled:boolean; grouped?:boolean }
export function RegistrationFields({ value, change, disabled, grouped=false }: Props) {
  const fields = (names: readonly (keyof Fields)[]) => names.map(field=><label key={field}>{labels[field]}
    <input name={field} value={value[field]} onChange={e=>change({...value,[field]:e.target.value})}
      required={field!=='mileage'} maxLength={{name:120,rut:16,phone:24,email:254,plate:14,make:80,model:80,year:4,mileage:12}[field]}
      type={field==='email'?'email':field==='phone'?'tel':'text'}
      inputMode={['year','mileage'].includes(field)?'numeric':undefined}
      autoComplete={field==='name'?'name':field==='email'?'email':field==='phone'?'tel':'off'} />
  </label>)
  if(grouped)return <>
    <fieldset className="selfreg-fields" disabled={disabled}><legend>Cliente</legend>{fields(['name','rut','email','phone'])}</fieldset>
    <fieldset className="selfreg-fields" disabled={disabled}><legend>Vehículo</legend>{fields(['make','model','year','plate','mileage'])}</fieldset>
  </>
  return <fieldset className="selfreg-fields" disabled={disabled}>
    <legend>Datos del cliente y vehículo</legend>{fields(fieldNames)}
  </fieldset>
}
