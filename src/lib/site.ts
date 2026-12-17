export const RESUME_PATH = "/Kyle_Chu_Resume.pdf";

export const EMAIL = "kyleghchu@gmail.com";

export interface NavItem {
  label: string;
  href: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Experience", href: "/experience" },
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export interface ContactLink {
  label: string;
  /** Shown to the visitor, written out in full. */
  display: string;
  href: string;
  external: boolean;
  icon: "linkedin" | "envelope" | "github";
}

/** Order follows the Contact page spec: LinkedIn, Email, GitHub. */
export const CONTACT_LINKS: ContactLink[] = [
  {
    label: "LinkedIn",
    display: "linkedin.com/in/kych2204",
    href: "https://www.linkedin.com/in/kych2204/",
    external: true,
    icon: "linkedin",
  },
  {
    label: "Email",
    display: EMAIL,
    href: `mailto:${EMAIL}`,
    external: false,
    icon: "envelope",
  },
  {
    label: "GitHub",
    display: "github.com/kych23",
    href: "https://github.com/kych23",
    external: true,
    icon: "github",
  },
];

/** True when `href` is the current page or a section under it. */
export function isCurrentPage(pathname: string, href: string): boolean {
  const path = pathname.replace(/\/+$/, "") || "/";
  return path === href || path.startsWith(`${href}/`);
}
