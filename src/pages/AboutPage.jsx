import { Link } from "react-router-dom";
import { Code2, CheckCircle2, Award, ArrowRight, Compass, Layers } from "lucide-react";
import AnimatedBackground from "../components/home/AnimatedBackground";
import { LEARNING_TRACKS, getCategoryProjectsPath } from "../lib/categories";

const pillars = [
  {
    icon: Code2,
    title: "Real Code Execution",
    description:
      "Write Python directly inside the AlgorithmGuru workspace and validate every milestone against real execution checks.",
  },
  {
    icon: Layers,
    title: "Step-by-Step Milestones",
    description:
      "Each AI project breaks complex workflows down into structured steps — from data loading and preprocessing to training and evaluation.",
  },
  {
    icon: Award,
    title: "Quizzes & Verified Certificates",
    description:
      "Complete hands-on steps, pass the final assessment quiz, and earn verifiable PDF certificates you can share with employers.",
  },
];

const highlights = [
  "Hands-on Python labs across 6 specialized AI domains",
  "Guided theory, starter templates, and step validation",
  "Two-factor security and personal progress tracking",
  "Built for students, developers, and engineering teams",
];

export default function AboutPage() {
  return (
    <div className="bg-[#F7FAFB] text-[#16223A]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#F7FAFB] py-20">
        <AnimatedBackground fadeTo="#F7FAFB" />
        <div className="relative mx-auto max-w-5xl px-6 text-center">
          <span className="inline-flex rounded-full bg-[#119DA4]/10 px-4 py-1.5 text-xs font-semibold text-[#119DA4]">
            About AlgorithmGuru
          </span>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[#16223A] md:text-5xl">
            Learn AI engineering by shipping{" "}
            <span className="text-[#119DA4]">real projects</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-7 text-[#5B6E8C]">
            AlgorithmGuru replaces passive video watching with guided, hands-on
            coding workspaces across Machine Learning, Deep Learning, Computer
            Vision, NLP, Generative AI, and AI Agents.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-lg bg-[#16223A] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#119DA4]"
            >
              Explore Projects
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/contact"
              className="rounded-lg border border-[#16223A]/15 bg-white px-6 py-3 text-sm font-medium text-[#16223A] transition hover:border-[#119DA4] hover:text-[#119DA4]"
            >
              Get in touch
            </Link>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#16223A]">
              How AlgorithmGuru works
            </h2>
            <p className="mt-3 text-[#5B6E8C]">
              Every project combines clear theory, an interactive code workspace,
              and automated validation.
            </p>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-[#16223A]/8 bg-[#F7FAFB] p-7"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#119DA4]/10 text-[#119DA4]">
                    <Icon size={22} />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-[#16223A]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-6 text-[#5B6E8C]">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why + Learning Tracks */}
      <section className="bg-[#F7FAFB] py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#119DA4]">
              Our Focus
            </span>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#16223A]">
              From concept to portfolio-ready AI systems
            </h2>
            <p className="mt-4 text-base leading-7 text-[#5B6E8C]">
              Reading tutorials isn&apos;t enough when building production AI.
              AlgorithmGuru helps you practice every stage of the pipeline —
              cleaning data, training models, evaluating results, and verifying
              comprehension.
            </p>

            <ul className="mt-6 space-y-3">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 text-sm font-medium text-[#16223A]"
                >
                  <CheckCircle2 size={18} className="shrink-0 text-[#119DA4]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#16223A]/8 bg-white p-8">
            <div className="flex items-center gap-2.5 text-[#119DA4]">
              <Compass size={20} />
              <h3 className="text-lg font-semibold text-[#16223A]">
                Explore Learning Tracks
              </h3>
            </div>
            <p className="mt-2 text-sm text-[#5B6E8C]">
              Jump directly into projects filtered by specialization.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {LEARNING_TRACKS.map((track) => (
                <Link
                  key={track.category}
                  to={getCategoryProjectsPath(track.category)}
                  className="flex items-center justify-between rounded-xl border border-[#16223A]/10 px-4 py-3 text-sm font-medium text-[#16223A] transition hover:border-[#119DA4] hover:bg-[#119DA4]/5 hover:text-[#119DA4]"
                >
                  <span>{track.label}</span>
                  <ArrowRight size={15} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-[#16223A] py-16 text-white">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-6 text-center md:flex-row md:text-left">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
              Have questions or training a team?
            </h2>
            <p className="mt-2 text-sm text-white/70">
              Visit our Support Center or reach out directly to the AlgorithmGuru team.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/support"
              className="rounded-lg border border-white/20 px-5 py-2.5 text-sm font-medium text-white transition hover:border-white"
            >
              Support Center
            </Link>
            <Link
              to="/contact"
              className="rounded-lg bg-[#119DA4] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#0C7E83]"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
