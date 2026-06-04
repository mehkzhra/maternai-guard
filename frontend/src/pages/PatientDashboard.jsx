import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { predictPregnancyRisk } from "../services/riskService";
import { predictPreeclampsia } from "../services/preeclampsiaService";
import { generateCarePlan } from "../services/aiService";
import { saveAssessment } from "../services/assessmentService";
import { generateAssessmentPDF } from "../utils/reportGenerator";
import { sendWhatsAppAlert } from "../services/alertService";

export default function PatientDashboard() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    age: "",
    systolic_bp: "",
    diastolic_bp: "",
    blood_sugar: "",
    body_temp: "",
    heart_rate: "",
  });

  const [preeclampsiaData, setPreeclampsiaData] = useState({
   
  gravida: "",
  parity: "",
  gestational_age_weeks: "",
  age_years: "",
  bmi: "",
  diabetes: false,
  history_of_hypertension: false,
  systolic_bp: "",
  diastolic_bp: "",
  hb: "",
  fetal_weight_kg: "",
  protein_uria: false,
  uterine_artery_ri: "",
  uterine_artery_pi: "",
  amniotic_fluid_level_cm: "",
});
  

  const [result, setResult] = useState(null);
  const [preeclampsiaResult, setPreeclampsiaResult] = useState(null);
  const [carePlan, setCarePlan] = useState("");

  const [phoneNumber, setPhoneNumber] = useState("");

  const [loading, setLoading] = useState(false);
  const [careLoading, setCareLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [alertLoading, setAlertLoading] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePreeclampsiaChange = (e) => {
    const { name, value, type, checked } = e.target;

    setPreeclampsiaData({
      ...preeclampsiaData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setCarePlan("");

    try {
      const payload = {
        age: Number(formData.age),
        systolic_bp: Number(formData.systolic_bp),
        diastolic_bp: Number(formData.diastolic_bp),
        blood_sugar: Number(formData.blood_sugar),
        body_temp: Number(formData.body_temp),
        heart_rate: Number(formData.heart_rate),
      };

      const response = await predictPregnancyRisk(payload);
      setResult(response);
    } catch (error) {
      console.error(error);
      alert("Pregnancy risk prediction failed.");
    } finally {
      setLoading(false);
    }
  };

const handlePreeclampsiaSubmit = async (e) => {
  e.preventDefault();

  setPreeclampsiaResult(null);
  setCarePlan("");

  try {
    const payload = {
      gravida: Number(preeclampsiaData.gravida),
      parity: Number(preeclampsiaData.parity),
      gestational_age_weeks: Number(
        preeclampsiaData.gestational_age_weeks
      ),
      age_years: Number(preeclampsiaData.age_years),
      bmi: Number(preeclampsiaData.bmi),

      diabetes: preeclampsiaData.diabetes,

      history_of_hypertension:
        preeclampsiaData.history_of_hypertension,

      systolic_bp: Number(preeclampsiaData.systolic_bp),

      diastolic_bp: Number(
        preeclampsiaData.diastolic_bp
      ),

      hb: Number(preeclampsiaData.hb),

      fetal_weight_kg: Number(
        preeclampsiaData.fetal_weight_kg
      ),

      protein_uria: preeclampsiaData.protein_uria,

      uterine_artery_ri: Number(
        preeclampsiaData.uterine_artery_ri
      ),

      uterine_artery_pi: Number(
        preeclampsiaData.uterine_artery_pi
      ),

      amniotic_fluid_level_cm: Number(
        preeclampsiaData.amniotic_fluid_level_cm
      ),
    };

    const response = await predictPreeclampsia(payload);

    setPreeclampsiaResult(response);

  } catch (error) {
    console.error(error);
    alert("Pre-eclampsia prediction failed.");
  }
};

  const handleGenerateCarePlan = async () => {
    if (!result) {
      alert("Please complete pregnancy risk assessment first.");
      return;
    }

    setCareLoading(true);
    setCarePlan("");

    try {
      const payload = {
        user_role: "patient",
        pregnancy_risk_level: result.risk_level,
        pregnancy_risk_score: result.risk_score,
        pregnancy_explanation: result.explanation,
        preeclampsia_risk_level: preeclampsiaResult?.risk_level || null,
        preeclampsia_risk_score: preeclampsiaResult?.risk_score || null,
        preeclampsia_explanation: preeclampsiaResult?.explanation || null,
      };

      const response = await generateCarePlan(payload);
      setCarePlan(response.care_plan);
    } catch (error) {
      console.error(error);
      alert("AI care plan generation failed.");
    } finally {
      setCareLoading(false);
    }
  };

  const handleSaveAssessment = async () => {
    if (!result) {
      alert("Complete pregnancy risk assessment first.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        patient_id: user.id,
        patient_name: user.full_name,
        patient_email: user.email,

        pregnancy_risk_level: result.risk_level,
        pregnancy_risk_score: result.risk_score,
        pregnancy_explanation: result.explanation,

        preeclampsia_risk_level: preeclampsiaResult?.risk_level || null,
        preeclampsia_risk_score: preeclampsiaResult?.risk_score || null,
        preeclampsia_explanation: preeclampsiaResult?.explanation || null,

        ai_care_plan: carePlan || null,
      };

      await saveAssessment(payload);
      alert("Assessment saved successfully.");
    } catch (error) {
      console.error(error);
      alert("Failed to save assessment.");
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!result) {
      alert("Complete pregnancy risk assessment first.");
      return;
    }

    generateAssessmentPDF({
      user,
      pregnancyResult: result,
      preeclampsiaResult,
      carePlan,
    });
  };

  const handleSendWhatsAppAlert = async () => {
    if (!result) {
      alert("Complete assessment first.");
      return;
    }

    if (!phoneNumber) {
      alert("Enter WhatsApp number.");
      return;
    }

    setAlertLoading(true);

    try {
      const payload = {
        to_phone: phoneNumber,
        patient_name: user.full_name,
        pregnancy_risk_level: result.risk_level,
        pregnancy_risk_score: result.risk_score,
        preeclampsia_risk_level: preeclampsiaResult?.risk_level || null,
        preeclampsia_risk_score: preeclampsiaResult?.risk_score || null,
      };

      const response = await sendWhatsAppAlert(payload);
      alert(response.message);
    } catch (error) {
      console.error(error);
      alert("Failed to send WhatsApp alert.");
    } finally {
      setAlertLoading(false);
    }
  };

  const getRiskColor = (riskLevel) => {
    if (riskLevel === "High") return "bg-red-500";
    if (riskLevel === "Medium") return "bg-yellow-500";
    return "bg-green-500";
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-pink-600">
              Patient Dashboard
            </h1>
            <p className="text-gray-600 mt-2">
              Welcome, {user?.full_name}
            </p>
          </div>
          <button
            onClick={() => navigate("/patient/history")}
            className="bg-blue-600 text-white px-5 py-3 rounded-lg"
          >
            View My History
          </button>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-5 py-3 rounded-lg"
          >
            Logout
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div>
            <div className="bg-white rounded-2xl shadow-md p-8">
              <h2 className="text-2xl font-bold mb-6">
                Pregnancy Risk Assessment
              </h2>

              <form onSubmit={handleSubmit} className="space-y-5">
                {[
                  ["age", "Age", "number"],
                  ["systolic_bp", "Systolic Blood Pressure", "number"],
                  ["diastolic_bp", "Diastolic Blood Pressure", "number"],
                  ["blood_sugar", "Blood Sugar", "number"],
                  ["body_temp", "Body Temperature", "number"],
                  ["heart_rate", "Heart Rate", "number"],
                ].map(([name, label, type]) => (
                  <div key={name}>
                    <label className="block mb-2">{label}</label>
                    <input
                      type={type}
                      step={name === "body_temp" ? "0.1" : undefined}
                      name={name}
                      value={formData[name]}
                      onChange={handleChange}
                      required
                      className="w-full border rounded-lg px-4 py-3"
                    />
                  </div>
                ))}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-pink-600 text-white py-3 rounded-lg font-semibold disabled:bg-gray-400"
                >
                  {loading ? "Analyzing..." : "Predict Pregnancy Risk"}
                </button>
              </form>
            </div>

            <div className="bg-white rounded-2xl shadow-md p-8 mt-8">
              <h2 className="text-2xl font-bold mb-6">
                Pre-eclampsia Assessment
              </h2>

<form
  onSubmit={handlePreeclampsiaSubmit}
  className="space-y-5"
>

  {[
    ["gravida", "Gravida"],
    ["parity", "Parity"],
    ["gestational_age_weeks", "Gestational Age (Weeks)"],
    ["age_years", "Age (Years)"],
    ["bmi", "BMI"],
    ["systolic_bp", "Systolic BP"],
    ["diastolic_bp", "Diastolic BP"],
    ["hb", "Hemoglobin (HB)"],
    ["fetal_weight_kg", "Fetal Weight (kg)"],
    ["uterine_artery_ri", "Uterine Artery RI"],
    ["uterine_artery_pi", "Uterine Artery PI"],
    ["amniotic_fluid_level_cm", "Amniotic Fluid Level (cm)"],
  ].map(([name, label]) => (
    <div key={name}>
      <label className="block mb-2">
        {label}
      </label>

      <input
        type="number"
        step="0.1"
        name={name}
        value={preeclampsiaData[name]}
        onChange={handlePreeclampsiaChange}
        required
        className="w-full border rounded-lg px-4 py-3"
      />
    </div>
  ))}

  <div className="grid md:grid-cols-3 gap-4">

    {[
      ["diabetes", "Diabetes"],
      ["history_of_hypertension", "Hypertension History"],
      ["protein_uria", "Protein Uria"],
    ].map(([name, label]) => (
      <label
        key={name}
        className="flex items-center gap-3"
      >
        <input
          type="checkbox"
          name={name}
          checked={preeclampsiaData[name]}
          onChange={handlePreeclampsiaChange}
        />

        {label}
      </label>
    ))}

  </div>

  <button
    type="submit"
    className="w-full bg-red-500 text-white py-3 rounded-lg font-semibold"
  >
    Analyze Pre-eclampsia
  </button>

</form>
            </div>
          </div>

          <div>
            <div className="bg-white rounded-2xl shadow-md p-8">
              <h2 className="text-2xl font-bold mb-6">
                Pregnancy Risk Result
              </h2>

              {!result ? (
                <p className="text-gray-500">
                  Submit health data to see pregnancy risk result.
                </p>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2">Risk Level</h3>
                    <div
                      className={`inline-block px-5 py-3 rounded-xl text-white font-bold ${getRiskColor(
                        result.risk_level
                      )}`}
                    >
                      {result.risk_level}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Risk Score</h3>
                    <p className="text-3xl font-bold text-gray-800">
                      {result.risk_score}/100
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Explanation</h3>
                    <p className="text-gray-700">{result.explanation}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Recommendations</h3>
                    <ul className="list-disc pl-6 space-y-2">
                      {result.recommendations.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  {result.important_features?.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">
                      Top Model Factors
                    </h3>

                    <ul className="space-y-2">
                      {result.important_features.map((item, index) => (
                        <li
                          key={index}
                          className="flex justify-between border rounded-lg px-4 py-2"
                        >
                                <span>{item.feature}</span>
                                <span className="font-semibold">
                                {(item.importance * 100).toFixed(1)}%
                              </span>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-md p-8 mt-8">
              <h2 className="text-2xl font-bold mb-6">
                Pre-eclampsia Result
              </h2>

              {!preeclampsiaResult ? (
                <p className="text-gray-500">
                  Submit pre-eclampsia assessment to see result.
                </p>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2">Risk Level</h3>
                    <div
                      className={`inline-block px-5 py-3 rounded-xl text-white font-bold ${getRiskColor(
                        preeclampsiaResult.risk_level
                      )}`}
                    >
                      {preeclampsiaResult.risk_level}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Risk Score</h3>
                    <p className="text-3xl font-bold">
                      {preeclampsiaResult.risk_score}/100
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Explanation</h3>
                    <p>{preeclampsiaResult.explanation}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Recommendations</h3>
                    <ul className="list-disc pl-6 space-y-2">
                      {preeclampsiaResult.recommendations.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  {preeclampsiaResult.important_features?.length > 0 && (
  <div>
    <h3 className="font-semibold mb-2">
      Top Model Factors
    </h3>

    <ul className="space-y-2">
      {preeclampsiaResult.important_features.map((item, index) => (
        <li
          key={index}
          className="flex justify-between border rounded-lg px-4 py-2"
        >
          <span>{item.feature}</span>
          <span className="font-semibold">
            {(item.importance * 100).toFixed(1)}%
          </span>
        </li>
      ))}
    </ul>
  </div>
)}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-md p-8 mt-8">
              <h2 className="text-2xl font-bold mb-6">
                AI Care Assistant
              </h2>

              <p className="text-gray-600 mb-5">
                Generate personalized educational guidance based on assessment results.
              </p>

              <button
                onClick={handleGenerateCarePlan}
                disabled={careLoading}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold disabled:bg-gray-400"
              >
                {careLoading ? "Generating..." : "Generate AI Care Plan"}
              </button>

              {carePlan && (
                <div className="mt-6 bg-blue-50 border border-blue-100 rounded-xl p-6">
                  <h3 className="text-xl font-bold mb-4">
                    Personalized Care Guidance
                  </h3>
                  <pre className="whitespace-pre-wrap text-gray-700 font-sans leading-relaxed">
                    {carePlan}
                  </pre>
                </div>
              )}

              <div className="flex flex-wrap gap-4 mt-6">
                <button
                  onClick={handleSaveAssessment}
                  disabled={saving || !result}
                  className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold disabled:bg-gray-400"
                >
                  {saving ? "Saving..." : "Save Assessment"}
                </button>

                <button
                  onClick={handleDownloadPDF}
                  disabled={!result}
                  className="bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold disabled:bg-gray-400"
                >
                  Download PDF Report
                </button>
              </div>

              <div className="mt-8 border-t pt-6">
                <h3 className="text-xl font-bold mb-4">
                  WhatsApp Emergency Alert
                </h3>

                <input
                  type="text"
                  placeholder="+923001234567"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full border rounded-lg px-4 py-3 mb-4"
                />

                <button
                  onClick={handleSendWhatsAppAlert}
                  disabled={alertLoading || !result}
                  className="bg-green-700 text-white px-6 py-3 rounded-lg font-semibold disabled:bg-gray-400"
                >
                  {alertLoading ? "Sending..." : "Send WhatsApp Alert"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}