type ChevronDownIconProps = {
  color: string;
  size?: number;
};

// Indicador de selects y dropdowns de filtro
export default function ChevronDownIcon({ color, size = 14 }: ChevronDownIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 5L7 9L11 5" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
