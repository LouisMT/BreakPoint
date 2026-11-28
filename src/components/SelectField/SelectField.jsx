import { useId } from 'react'
import styles from './SelectField.module.css'

/**
 * A labelled dropdown. The selected option's description is shown below it.
 *
 * @param {object} props
 * @param {string} props.label
 * @param {Record<string, {label: string, description?: string}>} props.options
 * @param {string} props.value    id of the selected option
 * @param {(id: string) => void} props.onChange
 */
export function SelectField ({ label, options, value, onChange }) {
  const id = useId()
  const description = options[value]?.description

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>{label}</label>
      <select id={id} className={styles.select} value={value} onChange={event => onChange(event.target.value)}>
        {Object.entries(options).map(([optionId, option]) => (
          <option key={optionId} value={optionId}>{option.label}</option>
        ))}
      </select>
      {description && <p className={styles.description}>{description}</p>}
    </div>
  )
}
