import { apiClient } from "./apiClient";

const segment = (name, id) =>
  id ? `/master-data/${name}/${encodeURIComponent(id)}` : `/master-data/${name}`;

/** GET /master-data/divisions — returns data.items without meta. */
export function listDivisions() {
  return apiClient.get("/master-data/divisions");
}

/** GET /master-data/production-processes — optional { divisionId }; data.items without meta. */
export function listProductionProcesses(params) {
  return apiClient.get("/master-data/production-processes", { params });
}

// Items: GET/POST /master-data/items, GET/PUT/DELETE /master-data/items/:id
export function listItems(params) {
  return apiClient.get("/master-data/items", { params });
}
export function getItem(id) {
  return apiClient.get(segment("items", id));
}
export function createItem(payload) {
  return apiClient.post("/master-data/items", payload);
}
export function updateItem(id, payload) {
  return apiClient.put(segment("items", id), payload);
}
export function deleteItem(id) {
  return apiClient.delete(segment("items", id));
}

// Menus: GET/POST /master-data/menus, GET/PUT/DELETE /master-data/menus/:id (:id returns lots[])
export function listMenus(params) {
  return apiClient.get("/master-data/menus", { params });
}
export function getMenu(id) {
  return apiClient.get(segment("menus", id));
}
export function createMenu(payload) {
  return apiClient.post("/master-data/menus", payload);
}
export function updateMenu(id, payload) {
  return apiClient.put(segment("menus", id), payload);
}
export function deleteMenu(id) {
  return apiClient.delete(segment("menus", id));
}

// Lots: GET/POST /master-data/lots, GET /master-data/lots/:id (no update/delete)
export function listLots(params) {
  return apiClient.get("/master-data/lots", { params });
}
export function getLot(id) {
  return apiClient.get(segment("lots", id));
}
export function createLot(payload) {
  return apiClient.post("/master-data/lots", payload);
}

// Defect types: GET/POST /master-data/defect-types, PUT /master-data/defect-types/:id (no delete)
export function listDefectTypes(params) {
  return apiClient.get("/master-data/defect-types", { params });
}
export function createDefectType(payload) {
  return apiClient.post("/master-data/defect-types", payload);
}
export function updateDefectType(id, payload) {
  return apiClient.put(segment("defect-types", id), payload);
}

// Transporters: GET/POST /master-data/transporters, PUT /master-data/transporters/:id (no delete)
export function listTransporters(params) {
  return apiClient.get("/master-data/transporters", { params });
}
export function createTransporter(payload) {
  return apiClient.post("/master-data/transporters", payload);
}
export function updateTransporter(id, payload) {
  return apiClient.put(segment("transporters", id), payload);
}

// Drivers: GET/POST /master-data/drivers, PUT /master-data/drivers/:id (no delete)
export function listDrivers(params) {
  return apiClient.get("/master-data/drivers", { params });
}
export function createDriver(payload) {
  return apiClient.post("/master-data/drivers", payload);
}
export function updateDriver(id, payload) {
  return apiClient.put(segment("drivers", id), payload);
}

// Vehicles: GET/POST /master-data/vehicles, PUT /master-data/vehicles/:id (no delete)
export function listVehicles(params) {
  return apiClient.get("/master-data/vehicles", { params });
}
export function createVehicle(payload) {
  return apiClient.post("/master-data/vehicles", payload);
}
export function updateVehicle(id, payload) {
  return apiClient.put(segment("vehicles", id), payload);
}

export default {
  listDivisions,
  listProductionProcesses,
  listItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
  listMenus,
  getMenu,
  createMenu,
  updateMenu,
  deleteMenu,
  listLots,
  getLot,
  createLot,
  listDefectTypes,
  createDefectType,
  updateDefectType,
  listTransporters,
  createTransporter,
  updateTransporter,
  listDrivers,
  createDriver,
  updateDriver,
  listVehicles,
  createVehicle,
  updateVehicle,
};
