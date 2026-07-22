import type { CSSProperties, MouseEventHandler, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Colors } from '../../constants/colors';
import styles from './Button.module.css';

type ButtonColor = 'purple' | 'teal' | 'amber';
type ButtonVariant = 'solid' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonProps = {
  children: ReactNode;
  color?: ButtonColor;
  variant?: ButtonVariant;
  size?: ButtonSize;
  to?: string;
  type?: 'button' | 'submit';
  onClick?: MouseEventHandler;
  className?: string;
  disabled?: boolean;
};

// Replica el componente Figma "Marai/Button/Primary Purple|Teal|Amber" (nodos 24:1909, 24:1916,
// 24:1923): mismos hex de Default/Hover/Pressed por color, expuestos como CSS custom properties
// para que Button.module.css nunca tenga que hardcodear un hex.
const COLOR_TOKENS: Record<ButtonColor, { base: string; hover: string; pressed: string }> = {
  purple: { base: Colors.plusDark, hover: Colors.plusDarkHover, pressed: Colors.plusDarkPressed },
  teal: { base: Colors.primaryDark, hover: Colors.primaryDarkHover, pressed: Colors.primaryDarkPressed },
  amber: { base: Colors.partner, hover: Colors.partnerHover, pressed: Colors.partnerPressed },
};

function getSizeTokens(size: ButtonSize, variant: ButtonVariant) {
  if (size === 'sm') {
    return { padY: '10px', padX: '24px', fontSize: '14px', fontWeight: 700 };
  }
  if (size === 'lg') {
    return variant === 'outline'
      ? { padY: '16px', padX: '34px', fontSize: '15px', fontWeight: 600 }
      : { padY: '14px', padX: '32px', fontSize: '15px', fontWeight: 700 };
  }
  // md: tamaño del componente canónico de Figma (Marai/Button/Primary *)
  return { padY: '12px', padX: '24px', fontSize: '14px', fontWeight: 700 };
}

export default function Button({
  children,
  color = 'purple',
  variant = 'solid',
  size = 'md',
  to,
  type = 'button',
  onClick,
  className,
  disabled = false,
}: ButtonProps) {
  const tokens = COLOR_TOKENS[color];
  const sizeTokens = getSizeTokens(size, variant);

  const style = {
    '--btn-base': tokens.base,
    '--btn-hover': tokens.hover,
    '--btn-pressed': tokens.pressed,
    '--btn-text': Colors.white,
    '--btn-pad-y': sizeTokens.padY,
    '--btn-pad-x': sizeTokens.padX,
    '--btn-font-size': sizeTokens.fontSize,
    '--btn-font-weight': sizeTokens.fontWeight,
  } as CSSProperties;

  const classNames = [styles.button, styles[variant], className].filter(Boolean).join(' ');

  if (to) {
    return (
      <Link to={to} className={classNames} style={style} onClick={onClick}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classNames} style={style} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
