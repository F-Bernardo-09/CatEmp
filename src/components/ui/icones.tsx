import type { ReactNode } from "react";

interface IconeProps {
  className?: string;
}

function IconeBase({
  className = "size-4",
  children,
}: IconeProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export const IconeUpload = ({ className }: IconeProps) => (
  <IconeBase className={className}>
    <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" />
    <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
  </IconeBase>
);

export const IconeTag = ({ className }: IconeProps) => (
  <IconeBase className={className}>
    <path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Z" />
    <circle cx="7.5" cy="7.5" r="1" fill="currentColor" stroke="none" />
  </IconeBase>
);

export const IconeMais = ({ className }: IconeProps) => (
  <IconeBase className={className}>
    <path d="M12 5v14M5 12h14" />
  </IconeBase>
);

export const IconeCheck = ({ className }: IconeProps) => (
  <IconeBase className={className}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </IconeBase>
);

export const IconeLixeira = ({ className }: IconeProps) => (
  <IconeBase className={className}>
    <path d="M4 7h16M10 11v6M14 11v6" />
    <path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
  </IconeBase>
);

export const IconeCasa = ({ className }: IconeProps) => (
  <IconeBase className={className}>
    <path d="m3 10 9-7 9 7" />
    <path d="M5 9v11h14V9M9 20v-6h6v6" />
  </IconeBase>
);

export const IconeBusca = ({ className }: IconeProps) => (
  <IconeBase className={className}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-4-4" />
  </IconeBase>
);

export const IconeCarrinho = ({ className }: IconeProps) => (
  <IconeBase className={className}>
    <path d="M3 4h2l2.2 11.5a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 2-1.6L21 8H6" />
    <circle cx="10" cy="21" r="1" />
    <circle cx="18" cy="21" r="1" />
  </IconeBase>
);

export const IconePerfil = ({ className }: IconeProps) => (
  <IconeBase className={className}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </IconeBase>
);
