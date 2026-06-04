import { useEffect, useState } from "react";
import { getAdminStats } from "../services/adminService";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const fetchAdminStats = async () => {
    try {
      const data = await getAdminStats();
      setStats(data);
    } catch (error) {
      console.error("Failed to fetch admin stats:", error);
      alert("Failed to load admin dashboard.");
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    ["Total Users", stats?.total_users ?? 0, "bg-blue-100 text-blue-700"],
    ["Patients", stats?.total_patients ?? 0, "bg-pink-100 text-pink-700"],
    ["Doctors", stats?.total_doctors ?? 0, "bg-purple-100 text-purple-700"],
    ["Assessments", stats?.total_assessments ?? 0, "bg-green-100 text-green-700"],
    ["High Risk Cases", stats?.high_risk_cases ?? 0, "bg-red-100 text-red-700"],
    ["Urgent Follow-ups", stats?.urgent_followups ?? 0, "bg-orange-100 text-orange-700"],
    ["Scheduled Appointments", stats?.scheduled_appointments ?? 0, "bg-indigo-100 text-indigo-700"],
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-lg font-semibold">Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Admin Dashboard
        </h1>

        <p className="text-gray-600 mb-8">
          System-wide monitoring for MaternAI Guard.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {cards.map(([title, value, style]) => (
            <div key={title} className="bg-white rounded-xl shadow p-6">
              <p className="text-gray-500 mb-2">{title}</p>

              <h2 className={`text-3xl font-bold inline-block px-4 py-2 rounded-lg ${style}`}>
                {value}
              </h2>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}