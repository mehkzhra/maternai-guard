import React, { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  getAllAssessments,
  updateDoctorReview,
  updateAppointment,
} from "../services/assessmentService";

const DoctorDashboard = () => {
  const [assessments, setAssessments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const [reviewInputs, setReviewInputs] = useState({});
  const [loading, setLoading] = useState(true);
  const [appointmentInputs, setAppointmentInputs] = useState({});
  useEffect(() => {
    fetchAssessments();
  }, []);

  const fetchAssessments = async () => {
    try {
      const data = await getAllAssessments();
      setAssessments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching assessments:", error);
      setAssessments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewChange = (assessmentId, field, value) => {
    setReviewInputs((prev) => ({
      ...prev,
      [assessmentId]: {
        ...prev[assessmentId],
        [field]: value,
      },
    }));
  };

  const handleSaveReview = async (assessmentId) => {
    try {
      const currentReview = reviewInputs?.[assessmentId] || {};

      const payload = {
        doctor_note: currentReview.doctor_note ?? "",
        review_status: currentReview.review_status ?? "Pending",
      };

      await updateDoctorReview(assessmentId, payload);

      setAssessments((prev) =>
        prev.map((item) =>
          item.id === assessmentId
            ? {
                ...item,
                doctor_note: payload.doctor_note,
                review_status: payload.review_status,
              }
            : item
        )
      );

      alert("Doctor review saved successfully.");
    } catch (error) {
      console.error("Failed to save doctor review:", error);
      alert("Failed to save doctor review.");
    }
  };
  const handleAppointmentChange = (assessmentId, field, value) => {
  setAppointmentInputs((prev) => ({
    ...prev,
    [assessmentId]: {
      ...prev[assessmentId],
      [field]: value,
    },
  }));
};

const handleSaveAppointment = async (assessmentId) => {
  try {
    const currentAppointment = appointmentInputs?.[assessmentId] || {};

    const payload = {
      appointment_date: currentAppointment.appointment_date ?? null,
      appointment_reason: currentAppointment.appointment_reason ?? "",
      appointment_status:
        currentAppointment.appointment_status ?? "Not Scheduled",
    };

    await updateAppointment(assessmentId, payload);

    setAssessments((prev) =>
      prev.map((item) =>
        item.id === assessmentId
          ? {
              ...item,
              appointment_date: payload.appointment_date,
              appointment_reason: payload.appointment_reason,
              appointment_status: payload.appointment_status,
            }
          : item
      )
    );

    alert("Appointment updated successfully.");
  } catch (error) {
    console.error("Failed to update appointment:", error);
    alert("Failed to update appointment.");
  }
};
  const getMainRiskLevel = (assessment) => {
    return (
      assessment?.pregnancy_risk_level ||
      assessment?.preeclampsia_risk_level ||
      "Unknown"
    );
  };

  const filteredAssessments = assessments.filter((assessment) => {
    const name = assessment?.patient_name?.toLowerCase() || "";
    const email = assessment?.patient_email?.toLowerCase() || "";
    const search = searchTerm.toLowerCase();

    const matchesSearch = name.includes(search) || email.includes(search);

    const riskLevel = getMainRiskLevel(assessment).toLowerCase();

    const matchesRisk =
      riskFilter === "All" || riskLevel.includes(riskFilter.toLowerCase());

    return matchesSearch && matchesRisk;
  });

  const totalAssessments = assessments.length;

  const highRiskCount = assessments.filter(
    (a) =>
      a?.pregnancy_risk_level?.toLowerCase().includes("high") ||
      a?.preeclampsia_risk_level?.toLowerCase().includes("high")
  ).length;

  const mediumRiskCount = assessments.filter(
    (a) =>
      a?.pregnancy_risk_level?.toLowerCase().includes("medium") ||
      a?.preeclampsia_risk_level?.toLowerCase().includes("medium")
  ).length;

  const lowRiskCount = assessments.filter(
    (a) =>
      a?.pregnancy_risk_level?.toLowerCase().includes("low") ||
      a?.preeclampsia_risk_level?.toLowerCase().includes("low")
  ).length;

  const chartData = [
    { name: "High Risk", value: highRiskCount },
    { name: "Medium Risk", value: mediumRiskCount },
    { name: "Low Risk", value: lowRiskCount },
  ];

  const COLORS = ["#ef4444", "#f59e0b", "#22c55e"];

  const getStatusColor = (status) => {
    if (status === "Urgent Follow-up") return "text-red-600";
    if (status === "Reviewed") return "text-green-600";
    return "text-yellow-600";
  };

  const getRiskBadgeColor = (risk) => {
    const value = risk?.toLowerCase() || "";

    if (value.includes("high")) return "bg-red-100 text-red-700";
    if (value.includes("medium")) return "bg-yellow-100 text-yellow-700";
    if (value.includes("low")) return "bg-green-100 text-green-700";

    return "bg-gray-100 text-gray-700";
  };
  const getAppointmentStatusColor = (status) => {
    if (status === "Scheduled") return "text-blue-600";
    if (status === "Completed") return "text-green-600";
    if (status === "Cancelled") return "text-red-600";
    return "text-gray-600";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-lg font-semibold text-gray-700">
          Loading doctor dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">
          Doctor Dashboard
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-5 rounded-xl shadow">
            <p className="text-gray-500">Total Assessments</p>
            <h2 className="text-2xl font-bold">{totalAssessments}</h2>
          </div>

          <div className="bg-white p-5 rounded-xl shadow">
            <p className="text-gray-500">High Risk</p>
            <h2 className="text-2xl font-bold text-red-600">
              {highRiskCount}
            </h2>
          </div>

          <div className="bg-white p-5 rounded-xl shadow">
            <p className="text-gray-500">Medium Risk</p>
            <h2 className="text-2xl font-bold text-yellow-600">
              {mediumRiskCount}
            </h2>
          </div>

          <div className="bg-white p-5 rounded-xl shadow">
            <p className="text-gray-500">Low Risk</p>
            <h2 className="text-2xl font-bold text-green-600">
              {lowRiskCount}
            </h2>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow mb-6">
          <h2 className="text-xl font-semibold mb-4">Risk Analytics</h2>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  dataKey="value"
                  label
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Search by patient name or email..."
            className="border rounded-lg p-3 w-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            className="border rounded-lg p-3 w-full"
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
          >
            <option value="All">All Risks</option>
            <option value="High">High Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="Low">Low Risk</option>
          </select>
        </div>

        <div className="space-y-6">
          {filteredAssessments.length === 0 ? (
            <div className="bg-white p-6 rounded-xl shadow">
              <p className="text-gray-600">No assessments found.</p>
            </div>
          ) : (
            filteredAssessments.map((assessment) => (
              <div
                key={assessment?.id}
                className="bg-white p-6 rounded-xl shadow"
              >
                <div className="mb-4 flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      {assessment?.patient_name || "Unknown Patient"}
                    </h2>

                    <p className="text-sm text-gray-500">
                      {assessment?.patient_email || "No email available"}
                    </p>

                    <p className="text-sm text-gray-500">
                      Created:{" "}
                      {assessment?.created_at
                        ? new Date(assessment.created_at).toLocaleString()
                        : "N/A"}
                    </p>
                  </div>

                  <div className="text-sm">
                    <span
                      className={`px-3 py-1 rounded-full font-semibold ${getStatusColor(
                        assessment?.review_status || "Pending"
                      )}`}
                    >
                      {assessment?.review_status || "Pending"}
                    </span>
                  </div>
                </div>
                <div className="mt-4 border-t pt-4">
  <h3 className="text-lg font-semibold text-gray-800 mb-2">
    Follow-up Appointment
  </h3>

  <label className="block text-sm font-medium text-gray-700 mb-1">
    Appointment Date & Time
  </label>

  <input
    type="datetime-local"
    className="w-full border rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
    value={
      appointmentInputs?.[assessment?.id]?.appointment_date ??
      assessment?.appointment_date ??
      ""
    }
    onChange={(e) =>
      handleAppointmentChange(
        assessment.id,
        "appointment_date",
        e.target.value
      )
    }
  />

  <label className="block text-sm font-medium text-gray-700 mt-3 mb-1">
    Appointment Reason
  </label>

  <textarea
    className="w-full border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
    rows="3"
    placeholder="Reason for follow-up appointment..."
    value={
      appointmentInputs?.[assessment?.id]?.appointment_reason ??
      assessment?.appointment_reason ??
      ""
    }
    onChange={(e) =>
      handleAppointmentChange(
        assessment.id,
        "appointment_reason",
        e.target.value
      )
    }
  />

  <label className="block text-sm font-medium text-gray-700 mt-3 mb-1">
    Appointment Status
  </label>

  <select
    className="w-full border rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
    value={
      appointmentInputs?.[assessment?.id]?.appointment_status ??
      assessment?.appointment_status ??
      "Not Scheduled"
    }
    onChange={(e) =>
      handleAppointmentChange(
        assessment.id,
        "appointment_status",
        e.target.value
      )
    }
  >
    <option value="Not Scheduled">Not Scheduled</option>
    <option value="Scheduled">Scheduled</option>
    <option value="Completed">Completed</option>
    <option value="Cancelled">Cancelled</option>
  </select>

  <button
    onClick={() => handleSaveAppointment(assessment.id)}
    className="mt-3 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
  >
    Save Appointment
  </button>

  <p className="mt-2 text-sm">
    Appointment Status:{" "}
    <span
      className={`font-semibold ${getAppointmentStatusColor(
        assessment?.appointment_status || "Not Scheduled"
      )}`}
    >
      {assessment?.appointment_status || "Not Scheduled"}
    </span>
  </p>
</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border rounded-lg p-4">
                    <h3 className="font-semibold text-gray-700 mb-2">
                      Pregnancy Risk
                    </h3>

                    <span
                      className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mb-3 ${getRiskBadgeColor(
                        assessment?.pregnancy_risk_level
                      )}`}
                    >
                      {assessment?.pregnancy_risk_level || "N/A"}
                    </span>

                    <p>
                      <strong>Risk Score:</strong>{" "}
                      {assessment?.pregnancy_risk_score ?? "N/A"}
                    </p>

                    <p className="mt-2 text-sm text-gray-600">
                      {assessment?.pregnancy_explanation ||
                        "No explanation available."}
                    </p>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h3 className="font-semibold text-gray-700 mb-2">
                      Pre-eclampsia Risk
                    </h3>

                    <span
                      className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mb-3 ${getRiskBadgeColor(
                        assessment?.preeclampsia_risk_level
                      )}`}
                    >
                      {assessment?.preeclampsia_risk_level || "N/A"}
                    </span>

                    <p>
                      <strong>Risk Score:</strong>{" "}
                      {assessment?.preeclampsia_risk_score ?? "N/A"}
                    </p>

                    <p className="mt-2 text-sm text-gray-600">
                      {assessment?.preeclampsia_explanation ||
                        "No explanation available."}
                    </p>
                  </div>
                </div>

                <div className="mt-4 border rounded-lg p-4 bg-blue-50">
                  <h3 className="font-semibold text-gray-700 mb-2">
                    AI Care Plan
                  </h3>

                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                    {assessment?.ai_care_plan || "No care plan available."}
                  </p>
                </div>

                <div className="mt-4 border-t pt-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    Doctor Review
                  </h3>

                  <textarea
                    className="w-full border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows="3"
                    placeholder="Write doctor notes here..."
                    value={
                      reviewInputs?.[assessment?.id]?.doctor_note ??
                      assessment?.doctor_note ??
                      ""
                    }
                    onChange={(e) =>
                      handleReviewChange(
                        assessment.id,
                        "doctor_note",
                        e.target.value
                      )
                    }
                  />

                  <select
                    className="mt-3 w-full border rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={
                      reviewInputs?.[assessment?.id]?.review_status ??
                      assessment?.review_status ??
                      "Pending"
                    }
                    onChange={(e) =>
                      handleReviewChange(
                        assessment.id,
                        "review_status",
                        e.target.value
                      )
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="Reviewed">Reviewed</option>
                    <option value="Urgent Follow-up">Urgent Follow-up</option>
                  </select>

                  <button
                    onClick={() => handleSaveReview(assessment.id)}
                    className="mt-3 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Save Review
                  </button>

                  <p className="mt-2 text-sm">
                    Current Status:{" "}
                    <span
                      className={`font-semibold ${getStatusColor(
                        assessment?.review_status || "Pending"
                      )}`}
                    >
                      {assessment?.review_status || "Pending"}
                    </span>
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;