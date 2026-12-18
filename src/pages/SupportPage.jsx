import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  ChevronDown,
  Code2,
  Award,
  ShieldCheck,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import AnimatedBackground from "../components/home/AnimatedBackground";

const CATEGORIES = [
  "All",
  "Getting Started",
  "Code Editor",
  "Quizzes & Certificates",
  "Account & 2FA",
];

const FAQS = [
  {
    category: "Getting Started",
    question: "How do I start an AI project on AlgorithmGuru?",
    answer:
      "Create an account, open the Projects library, pick a specialization track, and click Start Project. Each project walks you step-by-step from setup to model evaluation.",
  },
  {
    category: "Getting Started",
    question: "Which AI tracks are included?",
    answer:
      "You can learn through guided projects in Machine Learning, Deep Learning, Computer Vision, NLP, Generative AI (including RAG), and AI Agents.",
  },
  {
    category: "Code Editor",
    question: "How does code execution and step validation work?",
    answer:
      "Inside the learning workspace, write Python in the Monaco editor and click Run & Validate. Your code executes in our sandboxed runner, shows live console output, and unlocks the next step once validation passes.",
  },
  {
    category: "Code Editor",
    question: "What if I get stuck on a coding step?",
    answer:
      "Each step includes theory notes, instructions, and a Solution toggle inside the editor toolbar so you can inspect reference code and learn the pattern.",
  },
  {
    category: "Quizzes & Certificates",
    question: "How do I reach 100% and earn a verified certificate?",
    answer:
      "Completing all coding steps brings your project progress to 90%. Passing the final project assessment quiz raises your progress to 100% and issues an official certificate with a verification ID and PDF download.",
  },
  {
    category: "Quizzes & Certificates",
    question: "Can I restart a completed project to practice again?",
    answer:
      "Yes. Both the Projects library and Dashboard include a Restart option on completed projects so you can reset step progress and retake the exercises.",
  },
  {
    category: "Account & 2FA",
    question: "How does Two-Factor Authentication (2FA) work?",
    answer:
      "You can enable email-based 2FA during onboarding or in your Profile / Settings page. At login, you'll enter a 6-digit verification code sent to your email. Make sure to store your 8-character backup codes safely.",
  },
  {
    category: "Account & 2FA",
    question: "What if I lose access to my email?",
    answer:
      "On the 2FA verification screen, click 'Can't access your email? Use a backup code' and enter one of the backup codes generated during setup. If none remain, contact support for recovery help.",
  },
];

const QUICK_CARDS = [
  {
    icon: BookOpen,
    title: "Browse Projects",
    description: "Explore hands-on AI tracks and filter by difficulty.",
    path: "/projects",
  },
  {
    icon: Code2,
    title: "Your Dashboard",
    description: "Resume in-progress projects and check completion stats.",
    path: "/dashboard",
  },
  {
    icon: Award,
    title: "Certificates",
    description: "Download PDF credentials and copy verification links.",
    path: "/certificates",
  },
  {
    icon: ShieldCheck,
    title: "Security & 2FA",
    description: "Manage email verification setup and account preferences.",
    path: "/settings",
  },
];

export default function SupportPage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [openIdx, setOpenIdx] = useState(0);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAQS.filter((item) => {
      const matchesCat =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [search, selectedCategory]);

  return (
    <div className="bg-[#F7FAFB] text-[#16223A]">
      {/* Hero + Search */}
      <section className="relative border-b border-[#16223A]/8 bg-[#F7FAFB] py-16">
        <AnimatedBackground fadeTo="#F7FAFB" />
        <div className="relative mx-auto max-w-4xl px-6 text-center">
          <span className="inline-flex rounded-full bg-[#119DA4]/10 px-3.5 py-1 text-xs font-semibold text-[#119DA4]">
            Support Center
          </span>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[#16223A] md:text-5xl">
            How can we help?
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-[#5B6E8C]">
            Find answers about projects, code validation, certificates, and
            account security.
          </p>

          <div className="relative mx-auto mt-8 max-w-xl">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#5B6E8C]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search help articles (e.g. 2FA, quiz, certificate)..."
              className="w-full rounded-xl border border-[#16223A]/12 bg-white py-3.5 pl-11 pr-4 text-sm text-[#16223A] shadow-xs outline-none transition focus:border-[#119DA4] focus:ring-4 focus:ring-[#119DA4]/10"
            />
          </div>
        </div>
      </section>

      {/* Quick Destinations */}
      <section className="py-12">
        <div className="mx-auto grid max-w-6xl gap-4 px-6 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                to={card.path}
                className="group rounded-2xl border border-[#16223A]/8 bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#119DA4]/40 hover:shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#119DA4]/10 text-[#119DA4]">
                  <Icon size={18} />
                </div>
                <h2 className="mt-4 text-base font-semibold text-[#16223A] group-hover:text-[#119DA4]">
                  {card.title}
                </h2>
                <p className="mt-1.5 text-xs leading-5 text-[#5B6E8C]">
                  {card.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="pb-20 pt-4">
        <div className="mx-auto max-w-4xl px-6">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setOpenIdx(0);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  selectedCategory === cat
                    ? "bg-[#16223A] text-white"
                    : "border border-[#16223A]/10 bg-white text-[#5B6E8C] hover:text-[#16223A]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-3">
            {filteredFaqs.length === 0 ? (
              <div className="rounded-2xl border border-[#16223A]/8 bg-white p-10 text-center">
                <p className="text-sm font-medium text-[#16223A]">
                  No matching help articles found.
                </p>
                <p className="mt-1 text-xs text-[#5B6E8C]">
                  Try another search term or reach out to our support team.
                </p>
              </div>
            ) : (
              filteredFaqs.map((faq, index) => {
                const isOpen = openIdx === index;
                return (
                  <div
                    key={faq.question}
                    className="overflow-hidden rounded-2xl border border-[#16223A]/8 bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? -1 : index)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                    >
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-[#119DA4]">
                          {faq.category}
                        </span>
                        <h3 className="mt-0.5 text-base font-medium text-[#16223A]">
                          {faq.question}
                        </h3>
                      </div>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-[#5B6E8C] transition-transform ${
                          isOpen ? "rotate-180 text-[#119DA4]" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#16223A]/6 px-6 py-4 text-sm leading-6 text-[#5B6E8C]">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Contact CTA */}
          <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-2xl bg-[#16223A] p-7 text-white sm:flex-row">
            <div>
              <h3 className="text-lg font-semibold">Still need assistance?</h3>
              <p className="mt-1 text-sm text-white/70">
                Contact our support team directly and we&apos;ll help resolve your issue.
              </p>
            </div>
            <Link
              to="/contact?topic=support"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#119DA4] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#0C7E83]"
            >
              Contact Support
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
