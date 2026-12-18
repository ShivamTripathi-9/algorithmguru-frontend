import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Mail,
  MessageSquare,
  CheckCircle2,
  Send,
  LifeBuoy,
  Building2,
} from "lucide-react";
import { FaGithub, FaLinkedin, FaTwitter, FaYoutube } from "react-icons/fa";
import AnimatedBackground from "../components/home/AnimatedBackground";
import { SOCIAL_CHANNELS } from "../lib/categories";

const TOPICS = [
  { value: "general", label: "General Question" },
  { value: "enterprise", label: "Enterprise & Teams" },
  { value: "support", label: "Technical Support" },
  { value: "privacy", label: "Privacy & Data Request" },
  { value: "partnership", label: "Partnership / Academia" },
];

const CHANNEL_ICONS = {
  github: FaGithub,
  linkedin: FaLinkedin,
  twitter: FaTwitter,
  youtube: FaYoutube,
};

function resolveTopic(raw) {
  if (!raw) return "general";
  const normalized = raw.trim().toLowerCase();
  return TOPICS.some((t) => t.value === normalized) ? normalized : "general";
}

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const queryTopic = searchParams.get("topic");
  const activeChannel = searchParams.get("channel")?.toLowerCase() || "";

  const [topicOverride, setTopicOverride] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const activeTopic = topicOverride ?? resolveTopic(queryTopic);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }
    const topicLabel = TOPICS.find((t) => t.value === activeTopic)?.label || "General Question";
    const subjectLine = form.subject.trim()
      ? `[${topicLabel}] ${form.subject.trim()}`
      : `[${topicLabel}] Inquiry from ${form.name.trim()}`;
    const bodyText = `Name: ${form.name.trim()}\nEmail: ${form.email.trim()}\nTopic: ${topicLabel}\n\n${form.message.trim()}`;
    window.location.href = `mailto:support@algorithmguru.com?subject=${encodeURIComponent(subjectLine)}&body=${encodeURIComponent(bodyText)}`;
    setSubmitted(true);
    toast.success("Opening your email client to send your message.");
  };

  const resetForm = () => {
    setSubmitted(false);
    setTopicOverride(null);
    setForm({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  return (
    <div className="bg-[#F7FAFB] text-[#16223A]">
      {/* Header */}
      <section className="relative border-b border-[#16223A]/8 bg-[#F7FAFB] py-16">
        <AnimatedBackground fadeTo="#F7FAFB" />
        <div className="relative mx-auto max-w-6xl px-6 text-center">
          <span className="inline-flex rounded-full bg-[#119DA4]/10 px-3.5 py-1 text-xs font-semibold text-[#119DA4]">
            Contact AlgorithmGuru
          </span>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[#16223A] md:text-5xl">
            Let&apos;s connect
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-[#5B6E8C]">
            Questions about AI projects, team onboarding, Enterprise plans, or
            account support? Send us a note or check our Help Center.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-5">
          {/* Left Info & Community Channels */}
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-[#16223A]/8 bg-white p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#119DA4]/10 text-[#119DA4]">
                  <Mail size={18} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#16223A]">
                    Direct Email
                  </h2>
                  <p className="text-xs text-[#5B6E8C]">
                    Typical response within 1 business day
                  </p>
                </div>
              </div>
              <a
                href="mailto:support@algorithmguru.com"
                className="mt-4 inline-block text-sm font-medium text-[#119DA4] hover:underline"
              >
                support@algorithmguru.com
              </a>
            </div>

            <div className="rounded-2xl border border-[#16223A]/8 bg-white p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16223A]/5 text-[#16223A]">
                  <Building2 size={18} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#16223A]">
                    Enterprise & Universities
                  </h2>
                  <p className="text-xs text-[#5B6E8C]">
                    Custom workspaces & cohort onboarding
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-[#5B6E8C]">
                Select <strong>Enterprise & Teams</strong> in the form to request
                team licensing or dedicated AI project tracks.
              </p>
            </div>

            <div className="rounded-2xl border border-[#16223A]/8 bg-white p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#119DA4]/10 text-[#119DA4]">
                  <MessageSquare size={18} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#16223A]">
                    Community Channels
                  </h2>
                  <p className="text-xs text-[#5B6E8C]">
                    Follow updates and walkthroughs
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {SOCIAL_CHANNELS.map((channel) => {
                  const Icon = CHANNEL_ICONS[channel.id];
                  const isHighlighted = activeChannel === channel.id;
                  return (
                    <div
                      key={channel.id}
                      className={`rounded-xl border p-3 transition ${
                        isHighlighted
                          ? "border-[#119DA4] bg-[#119DA4]/5"
                          : "border-[#16223A]/8 bg-[#F7FAFB]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {Icon && (
                          <Icon
                            size={15}
                            className={
                              isHighlighted ? "text-[#119DA4]" : "text-[#16223A]"
                            }
                          />
                        )}
                        <span className="text-sm font-semibold text-[#16223A]">
                          {channel.label}
                        </span>
                        <span className="text-xs text-[#5B6E8C]">
                          · {channel.handle}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-5 text-[#5B6E8C]">
                        {channel.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[#16223A]/8 bg-[#16223A] p-6 text-white">
              <div className="flex items-center gap-2.5">
                <LifeBuoy size={18} className="text-[#119DA4]" />
                <h3 className="text-base font-semibold">Looking for quick answers?</h3>
              </div>
              <p className="mt-2 text-xs leading-5 text-white/70">
                Browse step-by-step troubleshooting for code execution, quizzes,
                2FA, and certificates.
              </p>
              <Link
                to="/support"
                className="mt-4 inline-block rounded-lg bg-[#119DA4] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0C7E83]"
              >
                Open Support Center
              </Link>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-[#16223A]/8 bg-white p-7 sm:p-9">
              {submitted ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                    <CheckCircle2 size={28} />
                  </div>
                  <h2 className="mt-5 text-2xl font-semibold text-[#16223A]">
                    Email Draft Ready!
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#5B6E8C]">
                    We&apos;ve prepared your message under{" "}
                    <span className="font-medium text-[#16223A]">
                      {TOPICS.find((t) => t.value === activeTopic)?.label}
                    </span>
                    . If your mail app didn&apos;t open automatically, email{" "}
                    <a
                      href="mailto:support@algorithmguru.com"
                      className="font-medium text-[#119DA4] hover:underline"
                    >
                      support@algorithmguru.com
                    </a>{" "}
                    from <span className="font-medium text-[#16223A]">{form.email}</span>.
                  </p>
                  <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="rounded-xl bg-[#16223A] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#119DA4]"
                    >
                      Send another message
                    </button>
                    <Link
                      to="/projects"
                      className="rounded-xl border border-[#16223A]/15 px-5 py-2.5 text-sm font-medium text-[#16223A] transition hover:border-[#119DA4] hover:text-[#119DA4]"
                    >
                      Explore Projects
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-semibold text-[#16223A]">
                    Send us a message
                  </h2>
                  <p className="mt-1.5 text-sm text-[#5B6E8C]">
                    Tell us what you need help with and we&apos;ll route it to the
                    right team.
                  </p>

                  <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-[#16223A]">
                          Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, name: e.target.value }))
                          }
                          placeholder="Your name"
                          className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[#16223A] outline-none transition focus:border-[#119DA4] focus:ring-4 focus:ring-[#119DA4]/10"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-[#16223A]">
                          Email Address
                        </label>
                        <input
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, email: e.target.value }))
                          }
                          placeholder="you@example.com"
                          className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[#16223A] outline-none transition focus:border-[#119DA4] focus:ring-4 focus:ring-[#119DA4]/10"
                        />
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-[#16223A]">
                          Topic
                        </label>
                        <select
                          value={activeTopic}
                          onChange={(e) => setTopicOverride(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#16223A] outline-none transition focus:border-[#119DA4] focus:ring-4 focus:ring-[#119DA4]/10"
                        >
                          {TOPICS.map((topic) => (
                            <option key={topic.value} value={topic.value}>
                              {topic.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-[#16223A]">
                          Subject
                        </label>
                        <input
                          type="text"
                          value={form.subject}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, subject: e.target.value }))
                          }
                          placeholder="Brief summary"
                          className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[#16223A] outline-none transition focus:border-[#119DA4] focus:ring-4 focus:ring-[#119DA4]/10"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-[#16223A]">
                        Message
                      </label>
                      <textarea
                        rows={5}
                        required
                        value={form.message}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, message: e.target.value }))
                        }
                        placeholder="Share details about your question, project, or team..."
                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-[#16223A] outline-none transition focus:border-[#119DA4] focus:ring-4 focus:ring-[#119DA4]/10"
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#16223A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#119DA4]"
                    >
                      <Send size={16} />
                      Send Message
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
