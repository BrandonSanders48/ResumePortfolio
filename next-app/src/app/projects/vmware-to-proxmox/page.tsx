import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "VMware to Proxmox Migration",
  description: "How Brandon Sanders moved clinical and administrative systems from VMware to Proxmox and eliminated recurring VMware licensing costs.",
};

export default function MigrationCaseStudy() {
  return (
    <article className="text-ink">
      <header className="border-b border-line bg-paper">
        <div className="mx-auto max-w-3xl px-6 py-10 sm:py-14">
          <Link href="/projects" className="text-sm font-semibold text-accent underline underline-offset-4">
            All projects
          </Link>
          <p className="mt-8 mb-3 text-sm font-semibold text-ink/65">Salina Health Education Foundation</p>
          <h1 className="max-w-[24ch] text-balance font-serif text-3xl leading-tight sm:text-4xl">
            Moving clinical infrastructure from VMware to Proxmox
          </h1>
          <p className="mt-5 max-w-[60ch] text-lg leading-relaxed">
            I migrated the systems our clinical and administrative teams rely on from VMware to Proxmox.
            The move eliminated recurring VMware licensing costs with minimal disruption to staff.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-3xl space-y-9 px-6 py-10 text-base leading-7 sm:py-14 sm:text-lg sm:leading-8">
        <section>
          <h2 className="mb-3 font-serif text-2xl leading-tight sm:text-3xl">Why revisit VMware?</h2>
          <p>
            As IT and security lead for a healthcare organization with four locations and roughly 200 users,
            I was responsible for both infrastructure spending and the systems staff used each day. When VMware
            licensing prices rose after the Broadcom acquisition, keeping the existing platform meant carrying that
            higher cost into future budgets.
          </p>
          <p className="mt-4">
            VMware had one advantage: our workloads were already running there. Choosing Proxmox meant accepting
            a one-time migration across multiple hosts in exchange for ending the ongoing VMware licensing expense.
            The decision depended on whether I could make that change while staff continued their work.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-serif text-2xl leading-tight sm:text-3xl">The clinical constraint</h2>
          <p>
            A virtualization host runs several independent systems. Moving the infrastructure underneath them can
            affect people in different parts of the organization at the same time. For this cutover, I had to
            account for administrative staff who depended on those systems as well as the clinical teams delivering care.
          </p>
          <p className="mt-4">
            I owned the cutover plan and carried out the move. That connected the platform decision directly to
            its consequences: the same person weighing the licensing bill was responsible for keeping production
            workloads available through the transition.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-serif text-2xl leading-tight sm:text-3xl">What changed for the foundation</h2>
          <p>
            Proxmox took over the production workloads that had run on VMware. For the foundation, the financial
            result lasts beyond the cutover: those workloads no longer require recurring VMware licenses. This case
            study does not give a dollar amount for the savings. For staff,
            the change was largely behind the scenes, with minimal disruption to clinical and administrative systems.
          </p>
        </section>

        <aside className="border-t border-line pt-6 text-base leading-7">
          <h2 className="mb-2 font-semibold">Related work on Proxmox</h2>
          <p>
            In a separate project, I resolved compatibility issues to run Sophos Network Detection and Response on
            Proxmox and documented the configuration.{" "}
            <a href="https://github.com/BrandonSanders48/SophosNDR-Proxmox" className="font-semibold text-accent underline underline-offset-4">
              Read the deployment guide on GitHub
            </a>.
          </p>
        </aside>
      </div>
    </article>
  );
}
