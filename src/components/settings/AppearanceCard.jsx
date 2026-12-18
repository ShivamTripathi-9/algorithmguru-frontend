export default function AppearanceCard() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#16223A]">Appearance</h2>
          <p className="mt-1 text-sm text-[#5B6E8C]">
            Workspace theme settings. Dark mode is used automatically inside the code editor.
          </p>
        </div>

        <span className="shrink-0 rounded-full border border-slate-200 bg-slate-100 px-4 py-1.5 text-xs font-semibold text-[#16223A]">
          Light (Default)
        </span>
      </div>
    </div>
  );
}
