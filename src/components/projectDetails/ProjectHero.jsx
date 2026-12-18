import { Clock3, BarChart3, BookOpen } from "lucide-react";
import { getProjectImage, handleProjectImageError } from "../../lib/projectImages";
import { DIFFICULTY_BADGE_STYLES } from "../../lib/projectCatalog";

export default function ProjectHero({ project }) {
  return (
    <section className="bg-[#16223A] text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-[#119DA4] px-3.5 py-1 text-xs font-semibold text-white">
              {project.category}
            </span>

            <span
              className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                DIFFICULTY_BADGE_STYLES[project.difficulty] || DIFFICULTY_BADGE_STYLES.Beginner
              }`}
            >
              {project.difficulty}
            </span>
          </div>

          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
            {project.title}
          </h1>

          <p className="mt-5 max-w-3xl text-lg text-white/80">{project.description}</p>

          {Array.isArray(project.tags) && project.tags.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border border-[#3B5280] bg-[#223456] px-3 py-1 text-xs font-medium text-[#F1F5F9]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-6 text-white/85">
            <div className="flex items-center gap-2">
              <BarChart3 size={18} />
              {project.difficulty}
            </div>

            <div className="flex items-center gap-2">
              <Clock3 size={18} />
              {project.time}
            </div>

            <div className="flex items-center gap-2">
              <BookOpen size={18} />
              {project.steps.length} Learning steps
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/15 shadow-xl">
          <img
            src={getProjectImage(project)}
            alt={project.title}
            onError={(e) => handleProjectImageError(e, project)}
            className="aspect-video w-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
