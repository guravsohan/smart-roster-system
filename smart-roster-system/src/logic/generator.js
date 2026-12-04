import { sampleData } from "./data/sampleData";

const KEY = "roster-data-v1";
const fresh = () => JSON.parse(JSON.stringify(sampleData));

export const loadData = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return fresh();
};

export const saveData = (data) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {}
};

export const resetData = () => {
  try {
    localStorage.removeItem(KEY);
  } catch (e) {}
  return fresh();
};