import API from "./api";

export const sendWhatsAppAlert = async (data) => {
  const response = await API.post("/alerts/whatsapp", data);
  return response.data;
};