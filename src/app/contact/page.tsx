import ContactForm from "@/components/ContactForm";
import NearbyAreas from "@/components/NearbyAreas";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/contact");

export default function ContactPage() {
  return (
    <div id="body">
      <section className="content-wrapper main-content clear-fix">
        <div className="contact-w3ls">
          <div className="container">
            <div className="row">
              <div className="col-md-6">
                <div className="wthree-heading">
                  <h1 className="Main_header">Contact Us</h1>
                </div>
                <div className="bs-docs-example">
                  <table className="table">
                    <tbody>
                      <tr>
                        <td style={{ verticalAlign: "middle" }}>
                          <p style={{ margin: 0 }}>
                            <svg width="25" height="45" viewBox="0 0 51 67" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M25.5 0C11.441 0 0 11.3509 0 25.3065C0 45.1357 23.103 65.6097 24.0862 66.4696C24.4913 66.8241 24.9957 67 25.5 67C26.0043 67 26.5087 66.8241 26.9138 66.4724C27.897 65.6097 51 45.1357 51 25.3065C51 11.3509 39.559 0 25.5 0ZM25.5 39.0833C17.6885 39.0833 11.3333 32.8216 11.3333 25.125C11.3333 17.4284 17.6885 11.1667 25.5 11.1667C33.3115 11.1667 39.6667 17.4284 39.6667 25.125C39.6667 32.8216 33.3115 39.0833 25.5 39.0833Z" fill="#214AB3" />
                            </svg>
                          </p>
                        </td>
                        <td>&nbsp;</td>
                        <td style={{ verticalAlign: "middle" }}>
                          <a href="https://goo.gl/maps/KMxgfUTnkhYQaNyR7" target="_blank" rel="noreferrer">
                            The Elisabeth Gauba School, Sector-II, DIZ Area, Kali Bari Marg,<br />
                            New Delhi-110001. (Entry from Gate No-9 on Kali Bari Lane)
                          </a>
                        </td>
                      </tr>
                      <tr>
                        <td colSpan={3}>&nbsp;</td>
                      </tr>
                      <tr>
                        <td style={{ verticalAlign: "middle" }}>
                          <p style={{ margin: 0 }}>
                            <svg width="25" height="45" viewBox="0 0 60 42" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M59.4715 3.00078L41.2747 21L59.4715 38.9992C59.8004 38.3147 60 37.558 60 36.75V5.25C60 4.44185 59.8004 3.68527 59.4715 3.00078Z" fill="#214AB3" />
                              <path d="M54.7266 0H5.27344C4.46168 0 3.70172 0.198684 3.01418 0.526167L26.2716 23.5635C28.328 25.6108 31.672 25.6108 33.7284 23.5635L56.9858 0.526167C56.2983 0.198684 55.5383 0 54.7266 0Z" fill="#214AB3" />
                              <path d="M0.528516 3.00078C0.19957 3.68527 0 4.44185 0 5.25V36.75C0 37.5581 0.19957 38.3148 0.528516 38.9992L18.7253 21L0.528516 3.00078Z" fill="#214AB3" />
                              <path d="M38.7891 23.4746L36.2141 26.0381C32.7877 29.4493 27.2122 29.4493 23.7858 26.0381L21.2109 23.4746L3.01418 41.4738C3.70172 41.8013 4.46168 42 5.27344 42H54.7266C55.5383 42 56.2983 41.8013 56.9858 41.4738L38.7891 23.4746Z" fill="#214AB3" />
                            </svg>
                          </p>
                        </td>
                        <td>&nbsp;</td>
                        <td style={{ verticalAlign: "middle" }}>
                          <a href="mailto:theelisabethgaubaschool@gmail.com">theelisabethgaubaschool@gmail.com</a>
                          <br />
                          <a href="mailto:shivniketan1@rediffmail.com">shivniketan1@rediffmail.com</a>
                        </td>
                      </tr>
                      <tr>
                        <td colSpan={3}>&nbsp;</td>
                      </tr>
                      <tr>
                        <td style={{ verticalAlign: "middle" }}>
                          <p style={{ margin: 0 }}>
                            <svg width="25" height="45" viewBox="0 0 49 49" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M46.2778 34.0278C43.0111 34.0278 39.7444 33.4833 36.4778 32.3944C35.6611 32.1222 34.5721 32.3944 33.7556 32.9389L27.7667 38.9278C20.1446 35.1167 13.8833 28.5833 9.8 20.9611L15.7889 14.9722C16.6056 14.1556 16.8778 13.0667 16.3333 12.25C15.5167 9.25556 14.9722 5.98889 14.9722 2.72222C14.9722 1.08889 13.8833 0 12.25 0H2.72222C1.08889 0 0 1.08889 0 2.72222C0 28.3111 20.6889 49 46.2778 49C47.9111 49 49 47.9111 49 46.2778V36.75C49 35.1167 47.9111 34.0278 46.2778 34.0278ZM43.5556 24.5H49C49 10.8889 38.1111 0 24.5 0V5.44444C35.1167 5.44444 43.5556 13.8833 43.5556 24.5ZM32.6667 24.5H38.1111C38.1111 16.8778 32.1222 10.8889 24.5 10.8889V16.3333C29.1278 16.3333 32.6667 19.8722 32.6667 24.5Z" fill="#214AB3" />
                            </svg>
                          </p>
                        </td>
                        <td>&nbsp;</td>
                        <td style={{ verticalAlign: "middle" }}>
                          <a href="tel:+918800541280">+91-8800541280</a>
                          <br />
                          <a href="tel:011-23367633">011-23367633</a>
                          <br />
                          <a href="tel:011-41646990">011-41646990</a>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="col-md-6">
                <h2 className="Main_header" style={{ marginBottom: "20px", marginTop: "10px" }}>Leave a Message</h2>
                <ContactForm />
              </div>
            </div>
            <div className="clearfix"></div>
          </div>
          <NearbyAreas headingClass="Main_header" />
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1751.026819473637!2d77.20189775794539!3d28.628154449909182!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390cfd5178d7f5f3%3A0x78e84ed048246160!2sElisabeth+Gauba+School!5e0!3m2!1sen!2sin!4v1517739510402"
            width="100%"
            height="350"
            frameBorder="0"
            allowFullScreen
            title="School location map"
          ></iframe>
        </div>
      </section>
    </div>
  );
}
