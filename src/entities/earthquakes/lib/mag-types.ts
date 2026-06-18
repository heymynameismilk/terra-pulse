export interface MagTypeInfo {
  label: string;
}

// Display labels only; descriptions live in i18n (Dict.mag.types, keyed by code).
export const MAG_TYPE_INFO: Record<string, MagTypeInfo> = {
  mww: { label: "Mww" },
  mwc: { label: "Mwc" },
  mwb: { label: "Mwb" },
  mwr: { label: "Mwr" },
  mw: { label: "Mw" },
  mb: { label: "mb" },
  ms: { label: "Ms" },
  ml: { label: "ML" },
  md: { label: "Md" },
  mh: { label: "Mh" },
};

export function magTypeInfo(code: string): MagTypeInfo | undefined {
  return MAG_TYPE_INFO[code.toLowerCase()];
}
