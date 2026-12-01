import { toLabelMap } from "./option.utils";

/* Outbound shuttle (Meknès station -> Al Akhawayn University). Two departures
 * are offered, so the answer carries the chosen time rather than a yes/no. */
export const departureShuttleOptions = [
  { label: "Oui, navette de 10h", value: "10h" },
  { label: "Oui, navette de 12h30", value: "12h30" },
  { label: "Non", value: "no" },
] as const;

export const departureShuttleLabelMap = toLabelMap(departureShuttleOptions);
