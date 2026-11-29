import { useId } from 'react'
import styles from './SelectField.module.css'

interface Option {
  label: string
  description?: string
}

interface SelectFieldProps<Id extends string> {
  label: string
  /** The choices, keyed by id. */
  options: Record<Id, Option>
  /** Id of the selected option. */
  value: Id
  onChange: (id: Id) => void
}

/**
 * A labelled dropdown. The selected option's description is shown below it.
 */
export function SelectField<Id extends string> ({ label, options, value, onChange }: SelectFieldProps<Id>) {
  const id = useId()
  const description = options[value].description
  const entries = Object.entries(options) as Array<[Id, Option]>

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>{label}</label>
      <select id={id} className={styles.select} value={value} onChange={event => onChange(event.target.value as Id)}>
        {entries.map(([optionId, option]) => (
          <option key={optionId} value={optionId}>{option.label}</option>
        ))}
      </select>
      {description && <p className={styles.description}>{description}</p>}
    </div>
  )
}
