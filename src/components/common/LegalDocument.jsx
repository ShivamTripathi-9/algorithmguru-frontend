import { Link } from "react-router-dom";
import AnimatedBackground from "../home/AnimatedBackground";

/**
 * Shared layout for legal policy pages (Privacy Policy, Terms of Service)
 * with sticky section navigation and consistent AlgorithmGuru styling.
 */
export default function LegalDocument({
  badge,
  title,
  subtitle,
  lastUpdated,
  sections,
  relatedLinks = [],
}) {
  return (
    <div className="bg-[#F7FAFB] text-[#16223A]">
      <section className="relative border-b border-[#16223A]/8 bg-[#F7FAFB] py-16">
        <AnimatedBackground fadeTo="#F7FAFB" />
        <div className="relative mx-auto max-w-5xl px-6">
          <span className="inline-flex rounded-full bg-[#119DA4]/10 px-3.5 py-1 text-xs font-semibold text-[#119DA4]">
            {badge}
          </span>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[#16223A] md:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-[#5B6E8C]">
            {subtitle}
          </p>
          <p className="mt-4 text-xs font-medium text-[#5B6E8C]">
            Last updated: {lastUpdated}
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto grid max-w-5xl gap-8 px-6 lg:grid-cols-4">
          {/* Quick Section Jump */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-[#16223A]/8 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6E8C]">
                On this page
              </p>
              <nav className="mt-3 space-y-2">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="block text-sm text-[#5B6E8C] transition hover:text-[#119DA4]"
                  >
                    {section.title}
                  </a>
                ))}
              </nav>

              {relatedLinks.length > 0 && (
                <div className="mt-6 border-t border-[#16223A]/8 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6E8C]">
                    Related
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {relatedLinks.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        className="block text-sm font-medium text-[#119DA4] hover:underline"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Main Content */}
          <div className="space-y-6 lg:col-span-3">
            {sections.map((section) => (
              <article
                key={section.id}
                id={section.id}
                className="scroll-mt-24 rounded-2xl border border-[#16223A]/8 bg-white p-7"
              >
                <h2 className="text-xl font-semibold text-[#16223A]">
                  {section.title}
                </h2>
                <div className="mt-3 space-y-3 text-sm leading-7 text-[#5B6E8C]">
                  {section.paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                  {section.bullets && (
                    <ul className="list-disc space-y-1.5 pl-5 pt-1">
                      {section.bullets.map((bullet, idx) => (
                        <li key={idx}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
