import { apiClient, downloadBinary } from "./apiClient";

const hwi = (id) => (id ? `/delivery-notes/hwi/${encodeURIComponent(id)}` : "/delivery-notes/hwi");
const ams = (id) => (id ? `/delivery-notes/ams/${encodeURIComponent(id)}` : "/delivery-notes/ams");

// PT HWI delivery notes (zero stock effect; no delete endpoint)
export function listHwiDeliveryNotes(params) {
  return apiClient.get(hwi(), { params });
}
export function getHwiDeliveryNote(id) {
  return apiClient.get(hwi(id));
}
export function createHwiDeliveryNote(payload) {
  return apiClient.post(hwi(), payload);
}
export function updateHwiDeliveryNote(id, payload) {
  return apiClient.put(hwi(id), payload);
}

// PT AMS delivery notes (server-generated number; confirm-shipment deducts stock)
export function listAmsDeliveryNotes(params) {
  return apiClient.get(ams(), { params });
}
export function getAmsDeliveryNote(id) {
  return apiClient.get(ams(id));
}
export function createAmsDeliveryNote(payload) {
  return apiClient.post(ams(), payload);
}
export function updateAmsDeliveryNote(id, payload) {
  return apiClient.put(ams(id), payload);
}

/** GET /delivery-notes/ams/next-number — preview only; the server assigns on create. */
export function getNextAmsNumber() {
  return apiClient.get("/delivery-notes/ams/next-number");
}

/** POST /delivery-notes/ams/:id/confirm-shipment — sole outbound deduction path; optional { shipmentDate }. */
export function confirmAmsShipment(id, payload) {
  return apiClient.post(`${ams(id)}/confirm-shipment`, payload);
}

/** GET /delivery-notes/ams/:id/pdf — binary download via the safe helper. */
export function downloadAmsDeliveryNotePdf(id) {
  return downloadBinary(`${ams(id)}/pdf`, { fallbackFilename: `surat-jalan-ams-${id}.pdf` });
}

export default {
  listHwiDeliveryNotes,
  getHwiDeliveryNote,
  createHwiDeliveryNote,
  updateHwiDeliveryNote,
  listAmsDeliveryNotes,
  getAmsDeliveryNote,
  createAmsDeliveryNote,
  updateAmsDeliveryNote,
  getNextAmsNumber,
  confirmAmsShipment,
  downloadAmsDeliveryNotePdf,
};
