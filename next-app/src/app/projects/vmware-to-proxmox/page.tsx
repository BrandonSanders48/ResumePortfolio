import type { Metadata } from "next";
import Link from "next/link";
import CompactHero from "@/components/CompactHero";

export const metadata: Metadata = {
  title: "VMware to Proxmox Migration",
  description: "How Brandon Sanders moved 10+ production VMs to Proxmox while limiting disruption to clinical and administrative systems.",
};

export default function MigrationCaseStudy() {
  return (
    <>
      <CompactHero
        eyebrow="Project case study"
        title="Moving clinical infrastructure from VMware to Proxmox"
        tagline="Salina Health Education Foundation"
        actions={<Link href="/projects" className="btn-outline">View all projects</Link>}
      />
      <article className="mx-auto max-w-3xl space-y-8 px-4 py-12 text-ink">
        <section>
          <h2 className="mb-2 font-serif text-2xl">Why change platforms?</h2>
          <p>After Broadcom acquired VMware, licensing price increases made it more expensive to keep our existing virtualization platform. Moving to Proxmox could eliminate that recurring expense. The challenge was moving the production systems that clinical and administrative teams relied on.</p>
        </section>
        <section>
          <h2 className="mb-2 font-serif text-2xl">Planning around clinical operations</h2>
          <p>I led the migration across multiple hosts. My responsibility covered both the choice of platform and the cutover itself. I planned the move around clinical and administrative operations so that changing the infrastructure would cause as little disruption as possible.</p>
        </section>
        <section>
          <h2 className="mb-2 font-serif text-2xl">What changed</h2>
          <p>We moved 10+ production virtual machines to Proxmox with minimal disruption. The foundation eliminated the recurring VMware licensing cost for those workloads.</p>
        </section>
      </article>
    </>
  );
}
