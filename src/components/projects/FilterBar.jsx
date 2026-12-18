import { CATEGORY_FILTERS } from "../../lib/categories";

const difficulties = ["All", "Beginner", "Intermediate", "Advanced"];

export default function FilterBar({ difficulty, category, onChange }) {
  return (
    <div className="mb-8 space-y-4">
      {/* Difficulty */}
      <div className="flex flex-wrap gap-3">
        {difficulties.map((item) => (
          <button
            key={item}
            onClick={() => onChange("difficulty", item)}
            className={`rounded-full border px-5 py-2 text-sm font-medium transition ${
              difficulty === item
                ? "border-[#119DA4] bg-[#119DA4] text-white"
                : "border-[#16223A]/15 bg-white text-[#16223A] hover:border-[#119DA4] hover:text-[#0C7E83]"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-3">
        {CATEGORY_FILTERS.map((item) => (
          <button
            key={item}
            onClick={() => onChange("category", item)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
              category === item
                ? "border-[#16223A] bg-[#16223A] text-white"
                : "border-[#16223A]/15 bg-white text-[#16223A] hover:border-[#16223A] hover:bg-[#16223A] hover:text-white"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}