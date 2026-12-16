import { Fragment, type ComponentType } from "react";
import { MailIcon, PhoneIcon, PinIcon } from "./icons";
import MessageForm from "./MessageForm";
import { Container, SectionTitle } from "./ui";

type ContactLink = { href: string; lines: string[]; external?: boolean };
type ContactGroup = { Icon: ComponentType<{ className?: string }>; links: ContactLink[] };

const groups: ContactGroup[] = [
  {
    Icon: PinIcon,
    links: [
      {
        href: "https://goo.gl/maps/KMxgfUTnkhYQaNyR7",
        lines: [
          "The Elisabeth Gauba School, Sector-II, DIZ Area, Kali Bari Marg,",
          "New Delhi-110001. (Entry from Gate No-9 on Kali Bari Lane)",
        ],
        external: true,
      },
    ],
  },
  {
    Icon: MailIcon,
    links: [
      { href: "mailto:theelisabethgaubaschool@gmail.com", lines: ["theelisabethgaubaschool@gmail.com"] },
      { href: "mailto:shivniketan1@rediffmail.com", lines: ["shivniketan1@rediffmail.com"] },
    ],
  },
  {
    Icon: PhoneIcon,
    links: [
      { href: "tel:+918800541280", lines: ["+91-8800541280"] },
      { href: "tel:011-23367633", lines: ["011-23367633"] },
      { href: "tel:011-41646990", lines: ["011-41646990"] },
    ],
  },
];

export default function ContactSection() {
  return (
    <section className="py-16 lg:py-24">
      <Container className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="flex min-w-0 flex-col gap-8">
          <SectionTitle>Contact Us</SectionTitle>
          <ul className="flex flex-col gap-4">
            {groups.map(({ Icon, links }) => (
              <li key={links[0].href} className="flex items-start gap-4">
                <span className="flex h-[2.875rem] w-7 shrink-0 items-center justify-center text-royal">
                  <Icon className="h-6 w-7" />
                </span>
                <div className="flex min-w-0 flex-col wrap-anywhere">
                  {links.map(({ href, lines, external }) => (
                    <a
                      key={href}
                      href={href}
                      {...(external && { target: "_blank", rel: "noreferrer" })}
                      className="py-2 text-body text-royal underline-offset-4 hover:underline"
                    >
                      {lines.map((line, i) => (
                        <Fragment key={line}>
                          {i > 0 && <br />}
                          {line}
                        </Fragment>
                      ))}
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1751.026819473637!2d77.20189775794539!3d28.628154449909182!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390cfd5178d7f5f3%3A0x78e84ed048246160!2sElisabeth+Gauba+School!5e0!3m2!1sen!2sin!4v1517739510402"
            title="School location map"
            allowFullScreen
            loading="lazy"
            className="min-h-72 w-full flex-1 rounded-photo border-0 bg-mist"
          />
        </div>
        <div className="flex flex-col gap-8 self-start rounded-photo bg-mist p-6 sm:p-10">
          <SectionTitle>Leave a Message</SectionTitle>
          <MessageForm />
        </div>
      </Container>
    </section>
  );
}
