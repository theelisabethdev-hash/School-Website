import { site } from "@/lib/site";
import { FacebookIcon, InstagramIcon } from "./icons";

const [facebook, instagram] = site.sameAs;

export default function SocialLinks({
  className = "",
  facebookUrl = facebook,
}: {
  className?: string;
  facebookUrl?: string;
}) {
  const links = [
    { label: "Facebook", href: facebookUrl, Icon: FacebookIcon },
    { label: "Instagram", href: instagram, Icon: InstagramIcon },
  ];

  return (
    <ul className={`-ml-2.5 flex ${className}`}>
      {links.map(({ label, href, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={label}
            className="flex size-11 items-center justify-center transition-opacity hover:opacity-75"
          >
            <Icon className="size-6" />
          </a>
        </li>
      ))}
    </ul>
  );
}
