import { useSettingsStore } from "../stores/useSettingsStore";

const TZ_OFFSETS = {
  "UTC+00:00": 0,
  "UTC-05:00": -5,
  "UTC+01:00": 1,
  "UTC+05:30": 5.5,
};

export function formatAppDate(dateInput) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);

  const { general } = useSettingsStore.getState().settings;
  const offsetHours = TZ_OFFSETS[general.timezone] ?? 0;
  const local = new Date(d.getTime() + offsetHours * 3600 * 1000);

  const dd = String(local.getUTCDate()).padStart(2, "0");
  const mm = String(local.getUTCMonth() + 1).padStart(2, "0");
  const yyyy = local.getUTCFullYear();

  switch (general.dateFormat) {
    case "DD/MM/YYYY":
      return `${dd}/${mm}/${yyyy}`;
    case "YYYY-MM-DD":
      return `${yyyy}-${mm}-${dd}`;
    default:
      return `${mm}/${dd}/${yyyy}`;
  }
}
