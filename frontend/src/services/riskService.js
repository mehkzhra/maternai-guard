import API from "./api";

export const predictPregnancyRisk = async (riskData) => {
  const response = await API.post("/risk/predict", riskData);
  return response.data;
};