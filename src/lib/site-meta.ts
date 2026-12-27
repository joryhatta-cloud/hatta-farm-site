export interface SiteMeta {
  name: string;
  nameAr: string;
  url: string;
  hours: string;
  contacts: {
    fares: string;
    nasser: string;
  };
  summary: string;
  summaryAr: string;
}

export const siteMeta: SiteMeta = {
  name: "Hatta Farms",
  nameAr: "بيوت عطلات واستراحات وشاليهات حتا",
  url: "https://www.hattafarm.com",
  hours: "08:00 AM – 02:00 AM",
  contacts: {
    fares: "+971 50 184 8844",
    nasser: "+971 50 336 6441",
  },
  summary:
    "Holiday homes, farmhouses, chalets, and villas in Hatta and Masfout, UAE — your gateway to the Hajar Mountains.",
  summaryAr:
    "بيوت عطلات واستراحات وشاليهات وفلل في حتا ومصفوت — حجز مباشر عبر واتساب بدون أقساط تابي.",
};
