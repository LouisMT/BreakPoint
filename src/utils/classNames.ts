/**
 * Joins class names, skipping empty and false values:
 * classNames(styles.panel, isActive && styles.active) → "panel_x active_y"
 */
export function classNames (...names: Array<string | false | null | undefined>): string {
  return names.filter(Boolean).join(' ')
}
