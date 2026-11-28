import './OptionGroup.css'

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
    <fieldset className="option-group">
      <legend className="option-group__legend">{legend}</legend>

      <div className="option-group__options">
        {Object.entries(options).map(([id, option]) => (
          <label key={id} className="option-group__option">
            <input
              type="radio"
              className="visually-hidden"
              name={name}
              value={id}
              checked={value === id}
              onChange={() => onChange(id)}
            />
            <span className="option-group__label">{option.label}</span>
            {option.description && <span className="option-group__description">{option.description}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
