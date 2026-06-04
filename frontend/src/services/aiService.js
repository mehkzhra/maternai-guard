import API from "./api";

export const generateCarePlan = async (data) => {
  const response = await API.post("/ai/care-plan", data);
  return response.data;
};