const base = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

export const BasketIcon = () => (
  <svg {...base} width={26} height={26}>
    <path d="M3 10h18l-2 9H5l-2-9Z" />
    <path d="M7 10l3-5M17 10l-3-5M9 14v2M15 14v2" />
  </svg>
)
export const ChevronIcon = () => (
  <svg {...base}><path d="m9 6 6 6-6 6" /></svg>
)
export const BackIcon = () => (
  <svg {...base}><path d="m15 6-6 6 6 6" /></svg>
)
export const PlusIcon = () => (
  <svg {...base}><path d="M12 5v14M5 12h14" /></svg>
)
export const MinusIcon = () => (
  <svg {...base}><path d="M5 12h14" /></svg>
)
export const CloseIcon = () => (
  <svg {...base} width={14} height={14} strokeWidth={2.6}><path d="M6 6l12 12M18 6 6 18" /></svg>
)
export const CopyIcon = () => (
  <svg {...base} width={20} height={20}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V6a2 2 0 0 1 2-2h8" />
  </svg>
)
export const CheckIcon = () => (
  <svg {...base} width={20} height={20} strokeWidth={2.6}><path d="m5 12 5 5 9-10" /></svg>
)
export const ClockIcon = () => (
  <svg {...base} width={18} height={18}>
    <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" />
    <path d="M3 4v4h4M12 8v4l3 2" />
  </svg>
)
export const CalendarIcon = () => (
  <svg {...base} width={18} height={18}>
    <rect x="4" y="5" width="16" height="15" rx="2" />
    <path d="M4 10h16M9 3v4M15 3v4M9.5 15l2 2 3.5-3.5" />
  </svg>
)
export const UserIcon = () => (
  <svg {...base} width={26} height={26}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="10" r="3.2" />
    <path d="M6.5 18.5a6.5 6.5 0 0 1 11 0" />
  </svg>
)
export const XCircleIcon = () => (
  <svg width={28} height={28} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="11" fill="#f0313b" />
    <path d="M8 8l8 8M16 8l-8 8" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
  </svg>
)
export const TicketIcon = () => (
  <svg {...base} width={26} height={26}>
    <path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4V8Z" />
    <path d="M9.5 14.5l5-5M10 10h.01M14 14h.01" />
  </svg>
)
