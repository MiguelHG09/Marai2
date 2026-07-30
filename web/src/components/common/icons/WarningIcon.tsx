type WarningIconProps = {
  color: string;
  size?: number;
};

// Icono de la alerta "Esta plataforma es para Partners y Empresas"
export default function WarningIcon({ color, size = 16 }: WarningIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 2L15 14H1L8 2Z" stroke={color} strokeWidth={1.2} strokeLinejoin="round" />
      <path d="M8 6.5V9.5" stroke={color} strokeWidth={1.2} strokeLinecap="round" />
      <circle cx="8" cy="11.5" r="0.7" fill={color} />
    </svg>
  );
}
