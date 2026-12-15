import Link from "next/link";
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Check,
  CircleDot,
  Cloud,
  Code2,
  Database,
  GitBranch,
  Layers3,
  LockKeyhole,
  Radar,
  ShieldCheck,
  Sparkles,
  Terminal,
  Waypoints,
} from "lucide-react";

const stackItems = [
  { name: "Node.js", source: "package.json", icon: Code2 },
  { name: "Docker", source: "Dockerfile", icon: Boxes },
  { name: "PostgreSQL", source: "schema.prisma", icon: Database },
  { name: "Cloud config", source: "terraform/", icon: Cloud },
];

const steps = [
  {
    number: "01",
    title: "Connect a repository",
    description:
      "Link GitHub and choose a repository your installation is allowed to access.",
    icon: GitBranch,
  },
  {
    number: "02",
    title: "Discover the stack",
    description:
      "Review technologies inferred from manifests and configuration—not assumptions about what is running.",
    icon: Radar,
  },
  {
    number: "03",
    title: "Build useful context",
    description:
      "Bring repository findings together with the operational signals your team chooses to connect.",
    icon: Waypoints,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#FFFFEB] text-[#1A1A1A]">
      <header className="sticky top-0 z-40 border-b border-[#1A1A1A]/10 bg-[#FFFFEB]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
          <Link className="flex items-center gap-2.5" href="/" aria-label="OpsBeacon home">
            <span className="grid size-9 place-items-center rounded-full bg-[#1A1A1A] text-[#F0D7FF]">
              <Radar className="size-5" strokeWidth={1.8} />
            </span>
            <span className="text-[17px] font-semibold tracking-[-0.06em]">opsbeacon</span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
            <a className="text-sm text-[#1A1A1A]/70 transition hover:text-[#1A1A1A]" href="#platform">
              Platform
            </a>
            <a
              className="text-sm text-[#1A1A1A]/70 transition hover:text-[#1A1A1A]"
              href="#integrations"
            >
              Stack discovery
            </a>
            <a
              className="text-sm text-[#1A1A1A]/70 transition hover:text-[#1A1A1A]"
              href="#how-it-works"
            >
              How it works
            </a>
            <a
              className="text-sm text-[#1A1A1A]/70 transition hover:text-[#1A1A1A]"
              href="#security"
            >
              Security
            </a>
          </nav>

          <div className="flex items-center gap-4">
            <Link
              className="hidden text-sm font-medium transition hover:opacity-65 sm:inline"
              href="/sign-in"
            >
              Sign in
            </Link>
            <Link
              className="inline-flex items-center gap-2 rounded-lg border border-[#1A1A1A] bg-[#F0D7FF] px-4 py-3 text-sm font-semibold transition hover:bg-[#e8c5ff]"
              href="/sign-up"
            >
              Get started <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative isolate">
          <div className="pointer-events-none absolute -right-36 top-14 -z-10 size-[520px] rounded-full bg-[#F0D7FF]/65 blur-3xl" />
          <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-12 lg:pb-32 lg:pt-24">
            <div className="max-w-[720px]">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#1A1A1A]/15 bg-white/65 px-3.5 py-2 text-xs font-medium text-[#1A1A1A]/75">
                <span className="size-2 rounded-full bg-[#034F46]" />
                Repository intelligence for modern teams
              </div>

              <h1 className="font-editorial text-[clamp(3.5rem,8vw,7.25rem)] leading-[0.88] tracking-[-0.055em]">
                Your stack,
                <br />
                <span className="text-[#034F46]">in better</span>
                <br />
                perspective.
              </h1>

              <p className="mt-7 max-w-[560px] text-lg leading-8 text-[#1A1A1A]/70 sm:text-xl">
                Understand what your repositories are built with, keep integrations distinct from
                detections, and bring operational context into one calm place.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  className="inline-flex items-center gap-2 rounded-lg border border-[#1A1A1A] bg-[#F0D7FF] px-5 py-4 text-sm font-semibold transition hover:-translate-y-0.5 hover:bg-[#e8c5ff]"
                  href="/sign-up"
                >
                  Connect a repository <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <a
                  className="inline-flex items-center gap-2 rounded-lg px-5 py-4 text-sm font-medium transition hover:bg-[#1A1A1A]/5"
                  href="#platform"
                >
                  Explore the platform <ArrowDown aria-hidden="true" className="size-4" />
                </a>
              </div>

              <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-[#1A1A1A]/15 pt-5 text-sm text-[#1A1A1A]/65">
                <span className="inline-flex items-center gap-2">
                  <Check aria-hidden="true" className="size-4 text-[#034F46]" />
                  No repository cloning
                </span>
                <span className="inline-flex items-center gap-2">
                  <Check aria-hidden="true" className="size-4 text-[#034F46]" />
                  Detected is not connected
                </span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[620px] lg:ml-auto">
              <div className="absolute -left-7 top-12 hidden size-24 rounded-[32px] bg-[#FFA946] sm:block" />
              <div className="absolute -bottom-8 right-7 size-32 rounded-full bg-[#F0D7FF]" />
              <div className="relative rounded-[32px] bg-[#034F46] p-3 shadow-[0_30px_90px_rgba(26,26,26,0.16)] sm:p-5">
                <div className="rounded-[24px] bg-[#FFFFEB] p-5 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1A1A1A]/10 pb-5">
                    <div className="flex items-center gap-3">
                      <span className="grid size-11 place-items-center rounded-2xl bg-[#F0D7FF]">
                        <GitBranch aria-hidden="true" className="size-5" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold">Repository overview</p>
                        <p className="mt-1 text-xs text-[#1A1A1A]/55">Sample project · illustrative</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#E4E4D0] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em]">
                      Preview
                    </span>
                  </div>

                  <div className="mt-5 rounded-2xl bg-[#E4E4D0]/65 p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs text-[#1A1A1A]/50">github.com / northstar</p>
                        <p className="mt-1 text-base font-semibold">checkout-api</p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 text-[11px] text-[#1A1A1A]/70">
                        <CircleDot aria-hidden="true" className="size-3 text-[#034F46]" />
                        Scan example
                      </span>
                    </div>
                    <div className="mt-5 grid grid-cols-2 gap-2.5">
                      {stackItems.map(({ name, source, icon: Icon }) => (
                        <div
                          className="rounded-xl border border-[#1A1A1A]/8 bg-[#FFFFEB] p-3.5"
                          key={name}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <Icon aria-hidden="true" className="size-4 text-[#034F46]" />
                            <span className="rounded-full bg-[#F0D7FF]/70 px-2 py-1 text-[9px] font-medium text-[#1A1A1A]/70">
                              Detected
                            </span>
                          </div>
                          <p className="mt-3 text-sm font-semibold">{name}</p>
                          <p className="mt-1 truncate font-mono text-[10px] text-[#1A1A1A]/50">
                            {source}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#1A1A1A]/10 px-4 py-3.5">
                    <LockKeyhole aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#034F46]" />
                    <p className="text-xs leading-5 text-[#1A1A1A]/65">
                      A detected technology is repository evidence—not proof of a live connection
                      or healthy service.
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between px-2 pb-1 pt-4 text-[10px] font-medium uppercase tracking-[0.16em] text-[#FFFFEB]/65 sm:px-3">
                  <span>Example interface</span>
                  <span>Not live service data</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-[#1A1A1A]/10 bg-white/45">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-5 py-7 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
            <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#1A1A1A]/50">
              One view for a varied stack
            </p>
            <div className="flex flex-wrap gap-x-7 gap-y-3 text-sm font-medium text-[#1A1A1A]/70">
              <span className="inline-flex items-center gap-2"><Code2 className="size-4" /> Code</span>
              <span className="inline-flex items-center gap-2"><Boxes className="size-4" /> Containers</span>
              <span className="inline-flex items-center gap-2"><Cloud className="size-4" /> Cloud</span>
              <span className="inline-flex items-center gap-2"><Database className="size-4" /> Data</span>
              <span className="inline-flex items-center gap-2"><Activity className="size-4" /> Observability</span>
            </div>
          </div>
        </section>

        <section className="scroll-mt-24 py-20 sm:py-28 lg:py-36" id="platform">
          <div className="mx-auto grid max-w-[1440px] gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-12">
            <div className="max-w-xl">
              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#034F46]">
                A clearer starting point
              </p>
              <h2 className="font-editorial text-5xl leading-[0.98] tracking-[-0.04em] sm:text-6xl">
                From repository clues to shared context.
              </h2>
              <p className="mt-6 text-base leading-7 text-[#1A1A1A]/65">
                OpsBeacon begins with what your codebase tells us. Keep discovered technologies,
                authorized integrations, and runtime health as separate, explicit states.
              </p>
              <Link
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold underline decoration-[#034F46]/40 underline-offset-4 transition hover:decoration-[#034F46]"
                href="/sign-in"
              >
                Open your repositories <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </div>

            <div className="rounded-[32px] bg-[#F0D7FF] p-5 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1A1A1A]/55">
                    Flexible by design
                  </p>
                  <h3 className="mt-2 font-editorial text-3xl tracking-[-0.03em] sm:text-4xl">
                    Your stack, not a fixed checklist.
                  </h3>
                </div>
                <span className="grid size-12 place-items-center rounded-full bg-[#FFFFEB]">
                  <Layers3 aria-hidden="true" className="size-5" />
                </span>
              </div>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {stackItems.map(({ name, source, icon: Icon }, index) => (
                  <div className="rounded-2xl bg-[#FFFFEB] p-4 sm:p-5" key={name}>
                    <div className="flex items-center justify-between">
                      <span className="grid size-9 place-items-center rounded-xl bg-[#E4E4D0]">
                        <Icon aria-hidden="true" className="size-4" />
                      </span>
                      <span className="text-xs text-[#1A1A1A]/50">0{index + 1}</span>
                    </div>
                    <p className="mt-5 font-semibold">{name}</p>
                    <p className="mt-1 font-mono text-xs text-[#1A1A1A]/55">{source}</p>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-xs leading-5 text-[#1A1A1A]/60">
                Example categories only. Repository findings do not establish that a provider is
                connected, deployed, or operational.
              </p>
            </div>
          </div>
        </section>

        <section className="scroll-mt-24 rounded-t-[40px] bg-[#E4E4D0]/70 py-20 sm:rounded-t-[64px] sm:py-28 lg:py-32" id="integrations">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="grid gap-8 lg:grid-cols-[1fr_0.75fr] lg:items-end">
              <div className="max-w-3xl">
                <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#034F46]">
                  Discovery without assumptions
                </p>
                <h2 className="font-editorial text-5xl leading-[0.98] tracking-[-0.04em] sm:text-6xl">
                  Know what was found. Know what still needs connecting.
                </h2>
              </div>
              <p className="max-w-lg text-base leading-7 text-[#1A1A1A]/65 lg:justify-self-end">
                A manifest can suggest which services matter. OpsBeacon keeps that evidence
                separate from provider authorization and live health checks.
              </p>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {stackItems.map(({ name, source, icon: Icon }) => (
                <article
                  className="rounded-[24px] bg-[#FFFFEB] p-5 transition-transform duration-300 hover:-translate-y-1 sm:p-6"
                  key={name}
                >
                  <div className="flex items-center justify-between">
                    <span className="grid size-11 place-items-center rounded-full bg-[#F0D7FF]">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <span className="rounded-full border border-[#1A1A1A]/15 px-2.5 py-1 text-[10px] font-medium text-[#1A1A1A]/65">
                      Example
                    </span>
                  </div>
                  <h3 className="mt-8 text-lg font-semibold">{name}</h3>
                  <p className="mt-2 font-mono text-xs text-[#1A1A1A]/55">{source}</p>
                  <p className="mt-4 text-sm leading-6 text-[#1A1A1A]/65">
                    Repository evidence can help your team decide what to configure next.
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="scroll-mt-24 bg-[#034F46] py-20 text-[#FFFFEB] sm:py-28 lg:py-32" id="how-it-works">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="max-w-3xl">
              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#F0D7FF]">
                A deliberate workflow
              </p>
              <h2 className="font-editorial text-5xl leading-[0.98] tracking-[-0.04em] sm:text-6xl">
                Start with evidence. Add context as you go.
              </h2>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {steps.map(({ number, title, description, icon: Icon }) => (
                <article
                  className="rounded-[24px] border border-[#FFFFEB]/20 bg-[#FFFFEB]/[0.06] p-6 sm:p-8"
                  key={number}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-editorial text-5xl text-[#F0D7FF]">{number}</span>
                    <Icon aria-hidden="true" className="size-5 text-[#F0D7FF]" />
                  </div>
                  <h3 className="mt-9 text-xl font-semibold">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#FFFFEB]/70">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="scroll-mt-24 py-20 sm:py-28 lg:py-32" id="security">
          <div className="mx-auto grid max-w-[1440px] gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:px-12">
            <div>
              <span className="grid size-12 place-items-center rounded-full bg-[#F0D7FF]">
                <ShieldCheck aria-hidden="true" className="size-5" />
              </span>
              <p className="mb-5 mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-[#034F46]">
                Trust is part of the interface
              </p>
              <h2 className="font-editorial text-5xl leading-[0.98] tracking-[-0.04em] sm:text-6xl">
                Useful context. Clear boundaries.
              </h2>
              <p className="mt-6 max-w-lg text-base leading-7 text-[#1A1A1A]/65">
                See what the platform has actually observed—and what still depends on your
                configuration or approval.
              </p>
            </div>
            <div className="divide-y divide-[#1A1A1A]/15">
              <div className="flex gap-4 py-5 first:pt-0">
                <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-[#034F46]" />
                <div>
                  <h3 className="font-semibold">Repository evidence stays bounded</h3>
                  <p className="mt-2 text-sm leading-6 text-[#1A1A1A]/65">
                    Scanning reads selected repository metadata and manifests through GitHub; it
                    does not clone the repository or persist source contents.
                  </p>
                </div>
              </div>
              <div className="flex gap-4 py-5">
                <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-[#034F46]" />
                <div>
                  <h3 className="font-semibold">Detected is not connected</h3>
                  <p className="mt-2 text-sm leading-6 text-[#1A1A1A]/65">
                    A dependency or configuration file is a clue—not proof of a working cloud,
                    database, or monitoring integration.
                  </p>
                </div>
              </div>
              <div className="flex gap-4 py-5 last:pb-0">
                <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-[#034F46]" />
                <div>
                  <h3 className="font-semibold">Operational actions need human approval</h3>
                  <p className="mt-2 text-sm leading-6 text-[#1A1A1A]/65">
                    OpsBeacon does not currently execute production actions. Any future sensitive
                    action must have explicit authorization and approval.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 pb-20 sm:px-8 sm:pb-28 lg:px-12">
          <div className="relative mx-auto max-w-[1440px] overflow-hidden rounded-[36px] bg-[#F0D7FF] px-6 py-16 text-center sm:px-12 sm:py-20">
            <div className="absolute -right-14 -top-20 size-64 rounded-full border border-[#1A1A1A]/10" />
            <div className="absolute -bottom-40 -left-12 size-80 rounded-full border border-[#1A1A1A]/10" />
            <div className="relative mx-auto max-w-3xl">
              <span className="mx-auto grid size-11 place-items-center rounded-full bg-[#FFFFEB]">
                <Terminal aria-hidden="true" className="size-5" />
              </span>
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#1A1A1A]/60">
                Begin with your repository
              </p>
              <h2 className="mt-4 font-editorial text-5xl leading-[0.98] tracking-[-0.04em] sm:text-7xl">
                Make the moving parts easier to understand.
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[#1A1A1A]/65">
                Connect GitHub, choose an authorized repository, and review the technologies its
                configuration reveals.
              </p>
              <Link
                className="mt-8 inline-flex items-center gap-2 rounded-lg border border-[#1A1A1A] bg-[#FFFFEB] px-5 py-4 text-sm font-semibold transition hover:-translate-y-0.5 hover:bg-white"
                href="/sign-up"
              >
                Get started <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#1A1A1A]/10 bg-[#FFFFEB]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-9 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
          <Link className="flex items-center gap-2.5" href="/" aria-label="OpsBeacon home">
            <span className="grid size-8 place-items-center rounded-full bg-[#1A1A1A] text-[#F0D7FF]">
              <Radar className="size-4" />
            </span>
            <span className="text-sm font-semibold tracking-[-0.05em]">opsbeacon</span>
          </Link>
          <p className="text-xs text-[#1A1A1A]/55">
            Repository discovery and operational context, with clear boundaries.
          </p>
          <div className="flex gap-5 text-sm">
            <Link className="text-[#1A1A1A]/65 transition hover:text-[#1A1A1A]" href="/sign-in">
              Sign in
            </Link>
            <Link className="inline-flex items-center gap-1 font-medium" href="/sign-up">
              Create account <Sparkles aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
