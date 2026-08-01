import { useState } from 'react';
import { Colors } from '../../../constants/colors';
import styles from './FormFields.module.css';

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: 'text' | 'date' | 'number';
  helperText?: string;
}

export default function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  required,
  type = 'text',
  helperText
}: TextFieldProps) {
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
        <input
          id={id}
          type={type}
          className={styles.input}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{ color: Colors.textDarkWarm, ['--placeholder-color' as string]: Colors.textDisabledWarm }}
        />
      </div>

      {helperText && (
        <span className={styles.helperText} style={{ color: Colors.textMutedWarm }}>
          {helperText}
        </span>
      )}
    </div>
  );
}
