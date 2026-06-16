export interface MagTypeInfo {
  label: string;
  desc: string;
}

export const MAG_TYPE_INFO: Record<string, MagTypeInfo> = {
  mww: {
    label: "Mww",
    desc: "Моментная магнитуда по W-фазе — наиболее точная оценка для сильных событий.",
  },
  mwc: { label: "Mwc", desc: "Моментная магнитуда по центроиду механизма очага (CMT)." },
  mwb: { label: "Mwb", desc: "Моментная магнитуда по объёмным волнам." },
  mwr: { label: "Mwr", desc: "Региональная моментная магнитуда." },
  mw: { label: "Mw", desc: "Моментная магнитуда — по сейсмическому моменту очага." },
  mb: { label: "mb", desc: "Магнитуда по объёмным P-волнам (короткопериодным)." },
  ms: { label: "Ms", desc: "Магнитуда по поверхностным волнам." },
  ml: { label: "ML", desc: "Локальная магнитуда — классическая шкала Рихтера." },
  md: { label: "Md", desc: "Магнитуда по длительности сейсмической записи." },
  mh: { label: "Mh", desc: "Сводная (heritage) магнитуда из исторических каталогов." },
};

export function magTypeInfo(code: string): MagTypeInfo | undefined {
  return MAG_TYPE_INFO[code.toLowerCase()];
}
