export default function ProjectSteps({ project }) {
  const steps = project?.steps || [];

  return (
    <section className="rounded-2xl border border-[#16223A]/8 bg-white p-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold tracking-tight text-[#16223A]">
          Project steps
        </h2>
        <span className="rounded-full bg-[#119DA4]/10 px-3 py-1 text-xs font-medium text-[#119DA4]">
          {steps.length} {steps.length === 1 ? "Step" : "Steps"}
        </span>
      </div>

      <div className="mt-8 space-y-4">
        {steps.map((step) => (
          <div
            key={step.id}
            className="flex items-start gap-4 rounded-xl border border-[#16223A]/8 p-4 transition hover:border-[#119DA4]/30"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#119DA4] font-semibold text-white shadow-sm">
              {step.id}
            </div>

            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[#16223A] text-base">{step.title}</p>
              {step.description && (
                <p className="mt-1 text-sm text-[#5B6E8C] leading-relaxed">
                  {step.description}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
