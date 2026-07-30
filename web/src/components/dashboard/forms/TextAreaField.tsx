import { useState } from 'react';
import { Colors } from '../../../constants/colors';
import styles from './FormFields.module.css';

interface TextAreaFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}

export default function TextAreaField({ id, label, value, onChange, placeholder, rows = 3 }: TextAreaFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label} style={{ color: Colors.textBodyWarm }}>
        {label}
      </label>

      <div
        className={styles.wrapper}
        style={{ borderColor: focused ? Colors.plusDark : Colors.borderWarm, backgroundColor: Colors.white }}
      >
        <textarea
          id={id}
          rows={rows}
          className={styles.textarea}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{ color: Colors.textDarkWarm, ['--placeholder-color' as string]: Colors.textDisabledWarm }}
        />
      </div>
    </div>
  );
}
