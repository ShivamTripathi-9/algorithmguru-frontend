import { Link } from "react-router-dom";
import {
  FaGithub,
  FaLinkedin,
  FaTwitter,
  FaYoutube,
} from "react-icons/fa";
import useAuthStore from "../../store/authStore";
import BrandLogo from "../common/BrandLogo";
import {
  COMPANY_LINKS,
  LEARNING_TRACKS,
  SOCIAL_CHANNELS,
  getCategoryProjectsPath,
} from "../../lib/categories";

const SOCIAL_ICONS = {
  github: FaGithub,
  linkedin: FaLinkedin,
  twitter: FaTwitter,
  youtube: FaYoutube,
};

export default function Footer() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const platformLinks = isAuthenticated
    ? [
        { label: "Projects", path: "/projects" },
        { label: "Dashboard", path: "/dashboard" },
        { label: "Certificates", path: "/certificates" },
        { label: "Profile", path: "/profile" },
      ]
    : [
        { label: "Projects", path: "/projects" },
        { label: "Dashboard", path: "/dashboard" },
        { label: "Login", path: "/login" },
        { label: "Sign Up", path: "/signup" },
      ];

  return (
    <footer className="bg-[#16223A]/80 text-white">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link
              to={isAuthenticated ? "/dashboard" : "/"}
              className="mb-5 inline-flex items-center transition-opacity hover:opacity-90"
            >
              <BrandLogo size="lg" surface="dark" />
            </Link>

            <p className="max-w-md text-sm leading-6 text-white/60">
              Build real-world AI applications in Machine Learning, Deep
              Learning, Computer Vision, NLP, Generative AI, RAG and AI Agents
              with guided, step-by-step learning.
            </p>

            <div className="mt-6 flex gap-3">
              {SOCIAL_CHANNELS.map((channel) => {
                const Icon = SOCIAL_ICONS[channel.id];
                return (
                  <Link
                    key={channel.id}
                    to={channel.path}
                    aria-label={channel.label}
                    title={channel.label}
                    className="rounded-lg bg-white/5 p-2.5 text-white/70 transition-colors hover:bg-[#119DA4] hover:text-white"
                  >
                    <Icon size={16} />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Platform */}
          <div>
            <h3 className="mb-4 text-sm font-medium text-white/90">Platform</h3>
            <div className="space-y-3 text-sm text-white/60">
              {platformLinks.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="block transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Learning */}
          <div>
            <h3 className="mb-4 text-sm font-medium text-white/90">Learning</h3>
            <div className="space-y-3 text-sm text-white/60">
              {LEARNING_TRACKS.map((track) => (
                <Link
                  key={track.category}
                  to={getCategoryProjectsPath(track.category)}
                  className="block transition-colors hover:text-white"
                >
                  {track.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Company */}
          <div>
            <h3 className="mb-4 text-sm font-medium text-white/90">Company</h3>
            <div className="space-y-3 text-sm text-white/60">
              {COMPANY_LINKS.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="block transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 border-t border-white/10 pt-6 text-center text-sm text-white/40">
          © {new Date().getFullYear()} AlgorithmGuru. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
