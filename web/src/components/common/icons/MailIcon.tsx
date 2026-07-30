type MailIconProps = {
  color: string;
  size?: number;
};

// Icono del campo "Correo electrónico"
export default function MailIcon({ color, size = 16 }: MailIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M2 4C2 3.73478 2.10536 3.48043 2.29289 3.29289C2.48043 3.10536 2.73478 3 3 3H13C13.2652 3 13.5196 3.10536 13.7071 3.29289C13.8946 3.48043 14 3.73478 14 4V12C14 12.2652 13.8946 12.5196 13.7071 12.7071C13.5196 12.8946 13.2652 13 13 13H3C2.73478 13 2.48043 12.8946 2.29289 12.7071C2.10536 12.5196 2 12.2652 2 12V4Z"
        stroke={color}
        strokeWidth={1.2}
      />
      <path d="M2 4L8 9L14 4" stroke={color} strokeWidth={1.2} strokeLinecap="round" />
    </svg>
  );
}
