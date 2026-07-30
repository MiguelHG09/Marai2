type EyeIconProps = {
  color: string;
  size?: number;
};

// Icono "mostrar contraseña"
export default function EyeIcon({ color, size = 16 }: EyeIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M1 8C1 8 4 3 8 3C12 3 15 8 15 8C15 8 12 13 8 13C4 13 1 8 1 8Z"
        stroke={color}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      <circle cx="8" cy="8" r="2.2" stroke={color} strokeWidth={1.2} />
    </svg>
  );
}
