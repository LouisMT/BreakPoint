import controls from '../../styles/controls.module.css'
import styles from './OptionGroup.module.css'

/**
 * A set of radio buttons shown as tappable cards.
 *
 * @param {object} props
 * @param {string} props.name     form name shared by the radios
 * @param {string} props.legend   heading for the group
 * @param {Record<string, {label: string, description?: string}>} props.options
 * @param {string} props.value    id of the selected option
 * @param {(id: string) => void} props.onChange
 */
export function OptionGroup ({ name, legend, options, value, onChange }) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{legend}</legend>

      <div className={styles.options}>
        {Object.entries(options).map(([id, option]) => (
          <label key={id} className={styles.option}>
            <input
              type="radio"
              className={controls.visuallyHidden}
              name={name}
              value={id}
              checked={value === id}
              onChange={() => onChange(id)}
            />
            <span className={styles.label}>{option.label}</span>
            {option.description && <span className={styles.description}>{option.description}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
