import { motion } from "framer-motion";
import {
  HiOutlineFilm,
  HiOutlineFolder,
  HiOutlinePhoto,
} from "react-icons/hi2";
import { databases, programmingLanguages, storageCards } from "../data/content";
import { useI18n } from "../i18n/useI18n";
import { DeviconLogo } from "./TechIcon";

const storageIcons = {
  photos: HiOutlinePhoto,
  videos: HiOutlineFilm,
  files: HiOutlineFolder,
};

const sectionMotion = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45 } },
};

export default function FrontPage({ onLibraryClick, onDatabaseClick }) {
  const { t } = useI18n();
  return (
    <div className="space-y-14 pb-16">
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-2"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#00bfff]/80">
          {t("frontPageSubtitle")}
        </p>
        <h1 className="mt-2 bg-gradient-to-r from-white via-[#c8ecff] to-[#7de3ff] bg-clip-text text-3xl font-bold tracking-tight text-transparent md:text-4xl">
          {t("frontPageTitle")}
        </h1>
      </motion.header>

      <motion.section
        id="programming"
        variants={sectionMotion}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-40px" }}
      >
        <SectionTitle>{t("programming")}</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {programmingLanguages.map((lang, i) => (
            <motion.article
              key={lang.name}
              className="neon-card group rounded-2xl p-5 transition-all duration-300"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
              whileHover={{ y: -6, transition: { duration: 0.25 } }}
            >
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[rgba(0,191,255,0.25)] bg-[rgba(0,191,255,0.06)] shadow-[0_0_14px_rgba(0,191,255,0.15)]">
                  <DeviconLogo name={lang.name} className="!text-[1.75rem]" />
                </span>
                <h3 className="text-lg font-bold text-white">{lang.name}</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {lang.libraries.map((lib) => (
                  <motion.button
                    key={lib}
                    type="button"
                    onClick={() => onLibraryClick(lang.name, lib)}
                    className="rounded-full border border-[rgba(0,191,255,0.28)] bg-[rgba(0,191,255,0.08)] px-3 py-1 text-xs font-medium text-[#c8ecff] shadow-[0_0_10px_rgba(0,191,255,0.08)] transition-colors hover:border-[#00cfff] hover:bg-[rgba(0,191,255,0.18)] hover:text-white hover:shadow-[0_0_16px_rgba(0,191,255,0.25)]"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {lib}
                  </motion.button>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </motion.section>

      <motion.section
        id="databases"
        variants={sectionMotion}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-40px" }}
      >
        <SectionTitle>{t("databases")}</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {databases.map((db, i) => (
            <motion.button
              key={db}
              type="button"
              onClick={() => onDatabaseClick(db)}
              className="neon-card group flex flex-col items-center rounded-2xl p-4 text-center transition-all duration-300"
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.03 }}
              whileHover={{ y: -5, scale: 1.02 }}
            >
              <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-xl border border-[rgba(0,191,255,0.2)] bg-[rgba(0,191,255,0.05)]">
                <DeviconLogo
                  name={db}
                  type="database"
                  className="!text-[2rem]"
                />
              </span>
              <span className="text-sm font-semibold text-[#e8f4ff]">{db}</span>
              <span className="mt-1 text-[10px] leading-tight text-[#6d8fa8] sm:text-xs">
                Direct Project &amp; File Storage
              </span>
            </motion.button>
          ))}
        </div>
      </motion.section>

      <motion.section
        id="storage"
        variants={sectionMotion}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-40px" }}
      >
        <SectionTitle>{t("storage")}</SectionTitle>
        <div className="grid gap-4 md:grid-cols-3">
          {storageCards.map((card, i) => {
            const Icon = storageIcons[card.id];
            return (
              <motion.div
                key={card.id}
                className="neon-card group flex min-h-[180px] flex-col items-center justify-center rounded-2xl p-8 text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ scale: 1.03 }}
              >
                <motion.div
                  className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border border-[rgba(0,191,255,0.35)] bg-[rgba(0,191,255,0.06)] shadow-[0_0_24px_rgba(0,191,255,0.2)]"
                  whileHover={{
                    boxShadow: "0 0 36px rgba(0,191,255,0.45)",
                    scale: 1.08,
                  }}
                >
                  <Icon className="text-4xl text-[#00bfff]" />
                </motion.div>
                <h3 className="text-lg font-bold text-[#7de3ff]">
                  {card.label}
                </h3>
              </motion.div>
            );
          })}
        </div>
      </motion.section>
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <h2 className="mb-5 flex items-center gap-3 text-xl font-semibold text-[#7de3ff] md:text-2xl">
      <span className="h-px flex-1 max-w-[40px] bg-gradient-to-r from-[#00bfff] to-transparent" />
      {children}
    </h2>
  );
}
