type XIconProps = {
  color: string;
  size?: number;
};

// Cierre de modales / marca de "no incluido" en tablas comparativas de planes
export default function XIcon({ color, size = 16 }: XIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 4L12 12" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <path d="M12 4L4 12" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}
