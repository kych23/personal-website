export const RESUME_PATH = "/resume";
export const RESUME_PDF = "/Kyle_Chu_SoftwareEngineer_2027_Resume.pdf";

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

/** The footer's "Last updated" month, e.g. "December 2026", read in New York
 *  time so a late-night build doesn't jump to the next month in UTC. */
export function formatLastUpdated(date: Date): {
  label: string;
  datetime: string;
} {
  if (Number.isNaN(date.getTime())) {
    throw new Error("Last updated needs a valid date");
  }
  const inNewYork = (month: "long" | "2-digit") =>
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      year: "numeric",
      month,
    })
      .formatToParts(date)
      .reduce<Record<string, string>>((all, { type, value }) => {
        all[type] = value;
        return all;
      }, {});
  const named = inNewYork("long");
  const numeric = inNewYork("2-digit");
  return {
    label: `${named.month} ${named.year}`,
    datetime: `${numeric.year}-${numeric.month}`,
  };
}
