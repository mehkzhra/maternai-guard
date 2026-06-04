import API from "./api";

export const predictPreeclampsia = async (data) => {
  const response = await API.post(
    "/preeclampsia/predict",
    data
  );

  return response.data;
};