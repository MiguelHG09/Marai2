type ChartIconProps = {
  color: string;
  size?: number;
};

// Glyph de la card "Métricas" — Figma nodo 21:300
export default function ChartIcon({ color, size = 24 }: ChartIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M6 12H4C3.44772 12 3 12.4477 3 13V20C3 20.5523 3.44772 21 4 21H6C6.55228 21 7 20.5523 7 20V13C7 12.4477 6.55228 12 6 12Z" fill={color} />
      <path d="M13 7H11C10.4477 7 10 7.44772 10 8V20C10 20.5523 10.4477 21 11 21H13C13.5523 21 14 20.5523 14 20V8C14 7.44772 13.5523 7 13 7Z" fill={color} />
      <path d="M20 3H18C17.4477 3 17 3.44772 17 4V20C17 20.5523 17.4477 21 18 21H20C20.5523 21 21 20.5523 21 20V4C21 3.44772 20.5523 3 20 3Z" fill={color} />
    </svg>
  );
}
