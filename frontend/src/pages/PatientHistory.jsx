import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getPatientAssessments } from "../services/assessmentService";
import { generateAssessmentPDF } from "../utils/reportGenerator";

export default function PatientHistory() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatientHistory();
  }, [user?.id]);

  const fetchPatientHistory = async () => {
    try {
      if (!user?.id) return;

      const data = await getPatientAssessments(user.id);
      setAssessments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch patient history:", error);
      alert("Failed to load patient history.");
    } finally {
      setLoading(false);
    }
  };

  const getRiskBadgeColor = (risk) => {
    const value = risk?.toLowerCase() || "";

    if (value.includes("high")) return "bg-red-100 text-red-700";
    if (value.includes("medium")) return "bg-yellow-100 text-yellow-700";
    if (value.includes("low")) return "bg-green-100 text-green-700";

    return "bg-gray-100 text-gray-700";
  };

  const getReviewStatusColor = (status) => {
    if (status === "Urgent Follow-up") return "text-red-600";
    if (status === "Reviewed") return "text-green-600";
    return "text-yellow-600";
  };

  const getAppointmentStatusColor = (status) => {
    if (status === "Scheduled") return "text-blue-600";
    if (status === "Completed") return "text-green-600";
    if (status === "Cancelled") return "text-red-600";
    return "text-gray-600";
  };

  const handleDownloadReport = (assessment) => {
    generateAssessmentPDF({
      user,
      pregnancyResult: {
        risk_level: assessment?.pregnancy_risk_level,
        risk_score: assessment?.pregnancy_risk_score,
        explanation: assessment?.pregnancy_explanation,
      },
      preeclampsiaResult: {
        risk_level: assessment?.preeclampsia_risk_level,
        risk_score: assessment?.preeclampsia_risk_score,
        explanation: assessment?.preeclampsia_explanation,
      },
      carePlan: assessment?.ai_care_plan,
      assessment,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-lg font-semibold text-gray-700">
          Loading history...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-pink-600">
              My Assessment History
            </h1>

            <p className="text-gray-600 mt-2">
              View previous assessments, doctor reviews, and appointments.
            </p>
          </div>

          <button
            onClick={() => navigate("/patient")}
            className="bg-gray-700 text-white px-5 py-3 rounded-lg"
          >
            Back to Dashboard
          </button>
        </div>

        {assessments.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-6">
            <p className="text-gray-600">
              No saved assessments found yet.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {assessments.map((assessment) => (
              <div
                key={assessment?.id}
                className="bg-white rounded-xl shadow p-6"
              >
                <div className="mb-4 flex justify-between items-start gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      Assessment #{assessment?.id}
                    </h2>

                    <p className="text-sm text-gray-500">
                      Created:{" "}
                      {assessment?.created_at
                        ? new Date(assessment.created_at).toLocaleString()
                        : "N/A"}
                    </p>
                  </div>

                  <button
                    onClick={() => handleDownloadReport(assessment)}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
                  >
                    Download Full Report
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-2">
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
                      <strong>Score:</strong>{" "}
                      {assessment?.pregnancy_risk_score ?? "N/A"}
                    </p>

                    <p className="text-sm text-gray-600 mt-2">
                      {assessment?.pregnancy_explanation ||
                        "No explanation available."}
                    </p>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-2">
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
                      <strong>Score:</strong>{" "}
                      {assessment?.preeclampsia_risk_score ?? "N/A"}
                    </p>

                    <p className="text-sm text-gray-600 mt-2">
                      {assessment?.preeclampsia_explanation ||
                        "No explanation available."}
                    </p>
                  </div>
                </div>

                <div className="mt-4 border rounded-lg p-4 bg-blue-50">
                  <h3 className="font-semibold mb-2">
                    AI Care Plan
                  </h3>

                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                    {assessment?.ai_care_plan || "No care plan saved."}
                  </p>
                </div>

                <div className="mt-4 grid md:grid-cols-2 gap-4">
                  <div className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-2">
                      Doctor Review
                    </h3>

                    <p>
                      <strong>Status:</strong>{" "}
                      <span
                        className={`font-semibold ${getReviewStatusColor(
                          assessment?.review_status || "Pending"
                        )}`}
                      >
                        {assessment?.review_status || "Pending"}
                      </span>
                    </p>

                    <p className="text-sm text-gray-700 mt-2 whitespace-pre-wrap">
                      {assessment?.doctor_note || "No doctor note yet."}
                    </p>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-2">
                      Follow-up Appointment
                    </h3>

                    <p>
                      <strong>Status:</strong>{" "}
                      <span
                        className={`font-semibold ${getAppointmentStatusColor(
                          assessment?.appointment_status || "Not Scheduled"
                        )}`}
                      >
                        {assessment?.appointment_status || "Not Scheduled"}
                      </span>
                    </p>

                    <p className="mt-2">
                      <strong>Date:</strong>{" "}
                      {assessment?.appointment_date || "Not scheduled"}
                    </p>

                    <p className="text-sm text-gray-700 mt-2 whitespace-pre-wrap">
                      {assessment?.appointment_reason ||
                        "No appointment reason added."}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}