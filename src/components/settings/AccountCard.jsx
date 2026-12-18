import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import useAuthStore from "../../store/authStore";

export default function AccountCard() {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = () => {
    logout();
    toast.success("Logged out");
    navigate("/", { replace: true });
  };

  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
      <h2 className="text-xl font-semibold text-red-700">Account</h2>
      <p className="mt-2 text-sm text-red-600">
        Sign out of this device or request permanent account deletion through our privacy team.
      </p>

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          Logout
        </button>

        <Link
          to="/contact?topic=privacy"
          className="inline-flex items-center rounded-xl border border-red-300 bg-white px-5 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100"
        >
          Request Account Deletion
        </Link>
      </div>
    </div>
  );
}
