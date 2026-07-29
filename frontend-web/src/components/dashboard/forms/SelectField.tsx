import { useState } from 'react';
import { Colors } from '../../../constants/colors';
import ChevronDownIcon from '../../common/icons/ChevronDownIcon';
import styles from './FormFields.module.css';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  required?: boolean;
  helperText?: string;
}

export default function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  placeholder = 'Selecciona una opción',
  required,
  helperText
}: SelectFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label} style={{ color: Colors.textBodyWarm }}>
        {label}
        {required && (
          <span className={styles.required} style={{ color: Colors.danger }}>
            {' '}
            *
          </span>
        )}
      </label>

      <div
        className={styles.wrapper}
        style={{ borderColor: focused ? Colors.plusDark : Colors.borderWarm, backgroundColor: Colors.white }}
      >
        <select
          id={id}
          className={styles.select}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{ color: value ? Colors.textDarkWarm : Colors.textDisabledWarm }}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon color={Colors.textMutedWarm} />
      </div>

      {helperText && (
        <span className={styles.helperText} style={{ color: Colors.textMutedWarm }}>
          {helperText}
        </span>
      )}
    </div>
  );
}
