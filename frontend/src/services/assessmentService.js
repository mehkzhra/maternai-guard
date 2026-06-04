import API from "./api";
import axios from "axios";
export const saveAssessment = async (data) => {
  const response = await API.post("/assessments/", data);
  return response.data;
};

export const getPatientAssessments = async (patientId) => {
  const response = await API.get(`/assessments/patient/${patientId}`);
  return response.data;
};

export const getAllAssessments = async () => {
  const response = await API.get("/assessments/");
  return response.data;
};
export const updateAppointment = async (assessmentId, appointmentData) => {
  const response = await API.put(
    `/assessments/appointment/${assessmentId}`,
    appointmentData
  );

  return response.data;
};

const API_URL = "http://localhost:8000";

export const updateDoctorReview = async (assessmentId, reviewData) => {
  const token = localStorage.getItem("token");

  const response = await axios.put(
    `${API_URL}/assessments/doctor-review/${assessmentId}`,
    reviewData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};