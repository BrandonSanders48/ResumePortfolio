import type { Metadata } from "next";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowDown, faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import CompactHero from "@/components/CompactHero";
import { technicalHighlights } from "@/lib/content";
import TechnicalHighlightsList from "@/components/TechnicalHighlightsList";

export const metadata: Metadata = {
  title: "Professional Highlights",
  description:
    "Employer feedback, recognitions, and a full technical highlights list for Brandon Sanders, CISSP, IT Security Leader and Cybersecurity Professional.",
};

/** Employer strip across the top of an Employer Feedback card, using the same
 *  logo tiles as the homepage's Experience section. */
function EmployerHeader({ logo, employer, label }: { logo: string; employer: string; label: string }) {
  return (
    <div className="flex items-center gap-3 px-5 py-4 border-b border-line">
      <Image
        src={logo}
        alt=""
        width={48}
        height={48}
        className="w-11 h-11 rounded-xl border border-line bg-white p-1 object-contain shrink-0"
      />
      <div className="min-w-0">
        <div className="font-semibold text-ink text-[0.95rem] leading-tight">{employer}</div>
        <div className="text-ink/65 text-xs mt-0.5">{label}</div>
      </div>
    </div>
  );
}

export default function HighlightsPage() {
  return (
    <>
      <CompactHero
        eyebrow="Brandon Sanders, CISSP"
        title="Professional Highlights"
        tagline="IT Security Leader · Risk & Compliance · Infrastructure Strategy · GRC"
        actions={
          <>
            <a href="#highlights" className="btn-primary">
              <FontAwesomeIcon icon={faArrowDown} className="text-xs" /> Employer Feedback
            </a>
            <a href="#technical" className="btn-outline">
              Technical Highlights
            </a>
          </>
        }
      />

      <Reveal>
        <section className="bg-paper py-16 md:py-20" id="highlights">
          <div className="max-w-6xl mx-auto px-4">
            <SectionHeading number="01" eyebrow="Recognition">
              Employer Feedback
            </SectionHeading>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-line">
                <EmployerHeader
                  logo="/files/images/logos/salina-family-healthcare.png"
                  employer="Salina Family Healthcare Center"
                  label="Service Excellence Nomination"
                />
                <div className="p-4">
                  <p className="mb-4 text-sm leading-relaxed text-ink/70">Sam Reddy nominated me for the Exceptional Employee – Non-Clinical award, citing how I teach colleagues, troubleshoot IT issues, and help staff keep their work moving.</p>
                  <div className="aspect-[4/3] relative rounded-xl overflow-hidden group">
                    <iframe
                      className="w-full h-full border-0 rounded-xl"
                      title="Service Excellence Nomination (PDF)"
                      loading="lazy"
                      src="/files/Service Excellence Nomination.pdf#view=FitH&toolbar=0&navpanes=0"
                    />
                    <a
                      className="absolute inset-0 flex items-center justify-center bg-ink/25 backdrop-blur-[2px] opacity-100 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                      href="/files/Service Excellence Nomination.pdf"
                      target="_blank"
                      rel="noopener"
                      aria-label="Open Service Excellence Nomination PDF in a new tab"
                    >
                      <span className="btn-primary">
                        <FontAwesomeIcon icon={faArrowUpRightFromSquare} /> Open PDF
                      </span>
                    </a>
                  </div>
                </div>
              </div>

              <div id="ceo-challenge-coin" className="scroll-mt-20 bg-white rounded-2xl border border-line">
                <EmployerHeader
                  logo="/files/images/logos/saint-francis-ministries.png"
                  employer="Saint Francis Ministries"
                  label="CEO Challenge Coin"
                />
                <div className="p-6">
                  <p className="text-ink/70 text-sm leading-relaxed mb-4">
                    William J. Clark, CEO of Saint Francis Ministries, presented me with a challenge coin for my IT work supporting the organization’s daily operations.
                  </p>
                  <a href="/files/images/SFM_Challenge_Coin-Both.png" className="block text-center" aria-label="View the full-size CEO Challenge Coin">
                    <Image
                      alt="Front & Rear of Saint Francis Ministries Challenge Coin"
                      src="/files/images/SFM_Challenge_Coin-Both.png"
                      width={500}
                      height={300}
                      sizes="350px"
                      className="mx-auto w-[70%] h-auto"
                    />
                  </a>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-line">
                <EmployerHeader logo="/files/images/logos/smg-unlimited.png" employer="SMG Unlimited" label="Employment History Letter" />
                <div className="p-4">
                  <div className="aspect-[4/3] relative rounded-xl overflow-hidden group">
                    <iframe
                      className="w-full h-full border-0 rounded-xl"
                      title="Employment History Letter - SMG Unlimited (PDF)"
                      loading="lazy"
                      src="/files/B Sanders Empl History Letter-SMG Unlimited.pdf#view=FitH&toolbar=0&navpanes=0"
                    />
                    <a
                      className="absolute inset-0 flex items-center justify-center bg-ink/25 backdrop-blur-[2px] opacity-100 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                      href="/files/B Sanders Empl History Letter-SMG Unlimited.pdf"
                      target="_blank"
                      rel="noopener"
                      aria-label="Open Employment History Letter PDF in a new tab"
                    >
                      <span className="btn-primary">
                        <FontAwesomeIcon icon={faArrowUpRightFromSquare} /> Open PDF
                      </span>
                    </a>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="bg-white py-16 md:py-20" id="about2">
          <div className="max-w-6xl mx-auto px-4">
            <SectionHeading number="02" eyebrow="Overview">
              Career Accomplishments
            </SectionHeading>
            <div className="max-w-3xl">
              <p className="text-ink/70 leading-relaxed">
                Throughout my career, I&apos;ve built a strong foundation in leadership, networking, cybersecurity, and systems administration,
                successfully managing complex environments across Windows, Linux, macOS and Kubernetes clusters. I have implemented secure and
                scalable solutions that improved reliability and efficiency, including deploying containerized workloads, strengthening security
                policies, and streamlining IT operations. My certifications, including (ISC)² Certified Information Systems Security Professional
                (CISSP), (ISC)² Certified in Cybersecurity (CC) and CompTIA Security+, reflect my dedication to industry best practices and
                continuous learning. Beyond certifications, I take pride in delivering practical results, optimizing infrastructure, supporting
                end users, and contributing to resilient IT systems that meet organizational goals.
              </p>
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="bg-ink py-16 md:py-20" id="technical">
          <div className="max-w-6xl mx-auto px-4">
            <SectionHeading number="03" eyebrow="The details" light>
              Technical Highlights
            </SectionHeading>
            <TechnicalHighlightsList
              items={technicalHighlights}
              intro="A quick scan of infrastructure, security, and operational wins across my roles."
            />
            <p className="text-white/55 text-sm italic mt-6">
              This is not an exhaustive list; it highlights some key achievements in IT infrastructure and security.
            </p>
          </div>
        </section>
      </Reveal>
    </>
  );
}
