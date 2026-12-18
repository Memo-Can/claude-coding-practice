type P = { className?: string };
const base = (className = "h-4 w-4") => ({
  className,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export const PlusIcon = ({ className }: P) => (
  <svg {...base(className)}><path d="M12 5v14M5 12h14" /></svg>
);
export const MinusIcon = ({ className }: P) => (
  <svg {...base(className)}><path d="M5 12h14" /></svg>
);
export const SearchIcon = ({ className }: P) => (
  <svg {...base(className)}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const SparkleIcon = ({ className }: P) => (
  <svg {...base(className)}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.5 2.5M15.2 15.2l2.5 2.5M6.3 17.7l2.5-2.5M15.2 8.8l2.5-2.5" /></svg>
);
export const CameraIcon = ({ className }: P) => (
  <svg {...base(className)}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
);
export const CloseIcon = ({ className }: P) => (
  <svg {...base(className)}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const ChevronLeftIcon = ({ className }: P) => (
  <svg {...base(className)}><path d="m15 18-6-6 6-6" /></svg>
);
export const ChevronRightIcon = ({ className }: P) => (
  <svg {...base(className)}><path d="m9 18 6-6-6-6" /></svg>
);
export const PencilIcon = ({ className }: P) => (
  <svg {...base(className)}><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></svg>
);
export const TrashIcon = ({ className }: P) => (
  <svg {...base(className)}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
);
export const AlertIcon = ({ className }: P) => (
  <svg {...base(className)}><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5M12 16h.01" /></svg>
);
export const CheckIcon = ({ className }: P) => (
  <svg {...base(className)}><path d="m5 12.5 4.5 4.5L19 7" /></svg>
);

/** App mark: a ring two-thirds full, echoing the daily goal bar. */
export const LogoMark = ({ className = "h-8 w-8" }: P) => (
  <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="9" fill="var(--color-pine)" />
    <circle
      cx="16" cy="16" r="8.5" fill="none" stroke="var(--color-pine-wash)" strokeWidth="3"
      strokeDasharray="40 60" strokeLinecap="round" transform="rotate(-90 16 16)"
    />
  </svg>
);
export const MoreIcon = ({ className }: P) => (
  <svg {...base(className)}><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></svg>
);
export const ArrowMoveIcon = ({ className }: P) => (
  <svg {...base(className)}><path d="M4 12h12M12 6l6 6-6 6" /></svg>
);
