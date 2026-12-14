/** The mark: the mascot's face, cream on the ocean accent. Kept bold so it still reads at favicon size. */
export function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--accent)" />
      <path d="M7 16.5L7.6 6.2Q7.9 5 9 5.7L14.2 10.4Z" fill="#fff8ee" />
      <path d="M25 16.5L24.4 6.2Q24.1 5 23 5.7L17.8 10.4Z" fill="#fff8ee" />
      <path d="M8.8 12.6L9.1 8.4L11.8 10.8Z" fill="#f2a38f" />
      <path d="M23.2 12.6L22.9 8.4L20.2 10.8Z" fill="#f2a38f" />
      <ellipse cx="16" cy="18.6" rx="10.2" ry="8.6" fill="#fff8ee" />
      <ellipse cx="12.2" cy="18" rx="1.5" ry="1.9" fill="#0a1a22" />
      <ellipse cx="19.8" cy="18" rx="1.5" ry="1.9" fill="#0a1a22" />
      <circle cx="12.7" cy="17.3" r="0.55" fill="#fff" />
      <circle cx="20.3" cy="17.3" r="0.55" fill="#fff" />
      <path d="M14.9 20.9Q16 20.1 17.1 20.9Q16.6 22 16 22.1Q15.4 22 14.9 20.9Z" fill="#e0705f" />
      <path d="M16 22.1q0 1.4-1.3 1.6M16 22.1q0 1.4 1.3 1.6" stroke="#0b3442" strokeWidth="0.7" strokeLinecap="round" fill="none" />
      <ellipse cx="9.6" cy="21.4" rx="1.6" ry="1" fill="#ff9f8c" opacity="0.7" />
      <ellipse cx="22.4" cy="21.4" rx="1.6" ry="1" fill="#ff9f8c" opacity="0.7" />
    </svg>
  );
}
