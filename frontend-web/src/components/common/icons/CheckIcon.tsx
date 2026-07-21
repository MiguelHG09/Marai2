type CheckIconProps = {
  color: string;
  size?: number;
};

// Check del hero ("Configuración en 5 min", etc.) — Figma nodo 21:285
export default function CheckIcon({ color, size = 16 }: CheckIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M3 8L6.5 11.5L13 5"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
