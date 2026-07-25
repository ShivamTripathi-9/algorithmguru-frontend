import DashboardHero from "../components/dashboard/DashboardHero";
import StatsGrid from "../components/dashboard/StatsGrid";
import ContinueLearning from "../components/dashboard/ContinueLearning";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#F7FAFB]">
      <DashboardHero />

      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ContinueLearning />
          </div>
          <div>
            <StatsGrid />
          </div>
        </div>
      </div>
    </div>
  );
}