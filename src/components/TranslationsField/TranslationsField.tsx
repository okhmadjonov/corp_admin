import { useState } from "react";
import { Icon } from "@/components/Icon/Icon";
import { toCyrillic } from "@/i18n/translit";
import { LANGS, LANG_LABELS, type Lang, type LocalizedText } from "@/i18n/types";
import styles from "./TranslationsField.module.scss";

export interface TranslationField {
  key: string;
  label: string;
  multiline?: boolean;
  maxLength?: number;
  /** o'zbek (lotin) tilida majburiy */
  required?: boolean;
  placeholder?: string;
}

interface Props {
  fields: TranslationField[];
  values: Record<string, LocalizedText>;
  onChange: (key: string, value: LocalizedText) => void;
  errors?: Record<string, string | undefined>;
}

/**
 * 4 tilli matn muharriri: yuqorida til tablari, pastda shu tildagi maydonlar.
 * Backend'dagi ...Translate jadvallariga mos (uz, uz-Cyrl, ru, en).
 */
export function TranslationsField({ fields, values, onChange, errors }: Props) {
  const [lang, setLang] = useState<Lang>("uz");

  const isMissing = (l: Lang) => fields.some((f) => !values[f.key]?.[l]?.trim());
  const canTranslit = fields.some((f) => values[f.key]?.uz.trim());

  const translit = () => {
    for (const f of fields) {
      const v = values[f.key];
      if (v.uz.trim()) onChange(f.key, { ...v, "uz-Cyrl": toCyrillic(v.uz) });
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.tabs} role="tablist" aria-label="Til">
        {LANGS.map((l) => (
          <button
            key={l}
            type="button"
            role="tab"
            aria-selected={lang === l}
            className={lang === l ? `${styles.tab} ${styles.active}` : styles.tab}
            onClick={() => setLang(l)}
          >
            {LANG_LABELS[l].name}
            {isMissing(l) && <span className={styles.dot} title="To'ldirilmagan" />}
          </button>
        ))}
      </div>

      {lang === "uz-Cyrl" && (
        <div className={styles.translit}>
          <span>Kirill yozuvini lotin matndan avtomatik yasash mumkin.</span>
          <button type="button" onClick={translit} disabled={!canTranslit}>
            <Icon name="refresh" size={14} />
            Lotindan o'girish
          </button>
        </div>
      )}

      <div className="form-stack">
        {fields.map((f) => {
          const v = values[f.key];
          const text = v[lang];
          const req = f.required && lang === "uz";
          const err = lang === "uz" ? errors?.[f.key] : undefined;
          const id = `tf-${f.key}-${lang}`;
          return (
            <label key={f.key} className={styles.field} htmlFor={id}>
              <span className={styles.labelRow}>
                <span className={styles.label}>
                  {f.label} <span className={styles.lang}>· {LANG_LABELS[lang].short}</span>
                  {req && <span className={styles.req}>*</span>}
                </span>
                {f.maxLength && (
                  <span className={styles.counter}>
                    {text.length}/{f.maxLength}
                  </span>
                )}
              </span>
              {f.multiline ? (
                <textarea
                  id={id}
                  rows={4}
                  value={text}
                  maxLength={f.maxLength}
                  placeholder={f.placeholder}
                  aria-invalid={!!err}
                  onChange={(e) => onChange(f.key, { ...v, [lang]: e.target.value })}
                />
              ) : (
                <input
                  id={id}
                  value={text}
                  maxLength={f.maxLength}
                  placeholder={f.placeholder}
                  aria-invalid={!!err}
                  onChange={(e) => onChange(f.key, { ...v, [lang]: e.target.value })}
                />
              )}
              {err && <span className={styles.error}>{err}</span>}
            </label>
          );
        })}
      </div>
    </div>
  );
}
