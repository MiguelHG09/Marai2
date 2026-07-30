import { useState, type ChangeEvent, type ReactNode } from 'react';
import { Colors } from '../../constants/colors';
import EyeIcon from './icons/EyeIcon';
import EyeOffIcon from './icons/EyeOffIcon';
import styles from './Input.module.css';

type InputProps = {
  id: string;
  label: string;
  type?: 'text' | 'email' | 'password';
  value: string;
  onChange: (value: string) => void;
  icon: ReactNode;
  placeholder?: string;
  error?: string;
  autoComplete?: string;
};

// Campo de texto reutilizable (Login Portal Partners)
export default function Input({
  id,
  label,
  type = 'text',
  value,
  onChange,
  icon,
  placeholder,
  error,
  autoComplete,
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';

  const borderColor = error ? Colors.danger : focused ? Colors.plusDark : Colors.borderWarm;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value);
  }

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id} style={{ color: Colors.textBodyWarm }}>
        {label}
      </label>

      <div className={styles.wrapper} style={{ borderColor, backgroundColor: Colors.white }}>
        <span className={styles.icon}>{icon}</span>
        <input
          id={id}
          className={styles.input}
          type={isPassword && revealed ? 'text' : type}
          value={value}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          style={{ color: Colors.textDarkWarm, ['--placeholder-color' as string]: Colors.textDisabledWarm }}
        />
        {isPassword && (
          <button
            type="button"
            className={styles.toggle}
            aria-label={revealed ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            onClick={() => setRevealed((current) => !current)}
          >
            {revealed ? (
              <EyeOffIcon color={Colors.textDisabledWarm} />
            ) : (
              <EyeIcon color={Colors.textDisabledWarm} />
            )}
          </button>
        )}
      </div>

      {error && (
        <span className={styles.errorMessage} style={{ color: Colors.danger }}>
          {error}
        </span>
      )}
    </div>
  );
}
