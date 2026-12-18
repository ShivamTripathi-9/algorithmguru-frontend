import AchievementGrid from "../components/achievements/AchievementGrid";

export default function AchievementsPage() {
  return (
    <div className="min-h-screen bg-[#F7FAFB]">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
        <div className="rounded-3xl bg-gradient-to-r from-[#16223A] to-[#119DA4] p-8 text-white">
          <h1 className="text-3xl font-bold">Achievements</h1>
          <p className="mt-2 text-white/80">
            Unlock badges as you start builds, pass validations, and earn project certificates.
          </p>
        </div>

        <AchievementGrid />
      </div>
    </div>
  );
}
