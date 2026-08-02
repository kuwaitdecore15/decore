"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, Trash2 } from "lucide-react";
import type {
  HeroSlide,
  HomeAboutContent,
  HomeBannerContent,
  HomepageContentMap,
  HomeSectionKey,
  StatItem,
  TestimonialItem,
  WhyChooseUsItem,
} from "@/lib/content-types";
import UploadField from "@/components/admin/upload-field";
import {
  Banner,
  Card,
  Field,
  Spinner,
  btnGhost,
  btnPrimary,
  inputCls,
  selectCls,
} from "@/components/admin/ui";

/**
 * Homepage section editor — one tab per section key, with forms matching the
 * JSON shapes in content-types.ts (hero slides, about, why-choose-us items,
 * statistics counters, testimonials).
 */

const TABS: { key: HomeSectionKey; label: string }[] = [
  { key: "hero", label: "Hero Slides" },
  { key: "about", label: "About Section" },
  { key: "why_choose_us", label: "Why Choose Us" },
  { key: "stats", label: "Statistics" },
  { key: "testimonials", label: "Testimonials" },
  { key: "banner", label: "Promo Banner" },
];

const ICONS = ["Award", "Ruler", "Clock", "ShieldCheck", "Sparkles", "Users"] as const;

const tabBtn = (active: boolean) =>
  `rounded-lg px-4 py-2 text-sm font-semibold transition ${
    active
      ? "bg-charcoal text-gold shadow-card"
      : "border border-charcoal/15 bg-white text-charcoal hover:border-gold hover:text-gold-dark"
  }`;

function listHelpers<T>(list: T[], setList: (next: T[]) => void) {
  return {
    update: (i: number, patch: Partial<T>) =>
      setList(list.map((item, idx) => (idx === i ? { ...item, ...patch } : item))),
    remove: (i: number) => setList(list.filter((_, idx) => idx !== i)),
    add: (item: T) => setList([...list, item]),
  };
}

export default function HomepageEditor({ sections }: { sections: HomepageContentMap }) {
  const router = useRouter();
  const [tab, setTab] = useState<HomeSectionKey>("hero");

  const [slides, setSlides] = useState<HeroSlide[]>(sections.hero.slides ?? []);
  const [about, setAbout] = useState<HomeAboutContent>(sections.about);
  const [whyItems, setWhyItems] = useState<WhyChooseUsItem[]>(sections.why_choose_us.items ?? []);
  const [statItems, setStatItems] = useState<StatItem[]>(sections.stats.items ?? []);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(
    sections.testimonials.items ?? []
  );
  const [banner, setBanner] = useState<HomeBannerContent>(sections.banner);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedTab, setSavedTab] = useState<HomeSectionKey | null>(null);

  const slideOps = listHelpers(slides, setSlides);
  const whyOps = listHelpers(whyItems, setWhyItems);
  const statOps = listHelpers(statItems, setStatItems);
  const testOps = listHelpers(testimonials, setTestimonials);

  function payloadFor(key: HomeSectionKey): Record<string, unknown> {
    switch (key) {
      case "hero":
        return { slides };
      case "about":
        return about as unknown as Record<string, unknown>;
      case "why_choose_us":
        return { items: whyItems };
      case "stats":
        return { items: statItems };
      case "testimonials":
        return { items: testimonials };
      case "banner":
        return banner as unknown as Record<string, unknown>;
    }
  }

  async function save(key: HomeSectionKey) {
    setBusy(true);
    setError(null);
    setSavedTab(null);
    try {
      const res = await fetch(`/api/admin/homepage/${key}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: payloadFor(key) }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setError(data?.error ?? "Save failed — please try again.");
        return;
      }
      setSavedTab(key);
      router.refresh();
    } catch {
      setError("Network error — the section was not saved.");
    } finally {
      setBusy(false);
    }
  }

  const removeBtn = (onClick: () => void, label: string) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.key} type="button" onClick={() => setTab(t.key)} className={tabBtn(tab === t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {error ? <Banner kind="error" message={error} /> : null}
      {savedTab === tab ? <Banner kind="success" message="Section saved — the homepage is updated." /> : null}

      {/* ── Hero ── */}
      {tab === "hero" ? (
        <Card className="space-y-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-stone2">
              The full-screen slides at the top of the homepage (image + bilingual title/subtitle).
            </p>
            <button
              type="button"
              className={btnGhost}
              onClick={() =>
                slideOps.add({ imageUrl: "", titleEn: "", titleAr: "", subtitleEn: "", subtitleAr: "" })
              }
            >
              <Plus className="h-4 w-4" /> Add slide
            </button>
          </div>
          {slides.length === 0 ? (
            <p className="rounded-lg border border-dashed border-charcoal/15 px-4 py-8 text-center text-sm text-stone2">
              No slides — the hero will be empty. Add at least one slide.
            </p>
          ) : (
            slides.map((s, i) => (
              <div key={i} className="rounded-xl border border-charcoal/10 bg-ivory p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-gold-dark">Slide #{i + 1}</span>
                  {removeBtn(() => slideOps.remove(i), `Remove slide ${i + 1}`)}
                </div>
                <Field label="Background image">
                  <UploadField kind="image" folder="homepage" value={s.imageUrl} onChange={(url) => slideOps.update(i, { imageUrl: url })} />
                </Field>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label="Title (English)">
                    <input value={s.titleEn} onChange={(e) => slideOps.update(i, { titleEn: e.target.value })} className={inputCls} />
                  </Field>
                  <Field label="Title (Arabic)" dir="rtl">
                    <input value={s.titleAr} onChange={(e) => slideOps.update(i, { titleAr: e.target.value })} className={inputCls} />
                  </Field>
                  <Field label="Subtitle (English)">
                    <input value={s.subtitleEn} onChange={(e) => slideOps.update(i, { subtitleEn: e.target.value })} className={inputCls} />
                  </Field>
                  <Field label="Subtitle (Arabic)" dir="rtl">
                    <input value={s.subtitleAr} onChange={(e) => slideOps.update(i, { subtitleAr: e.target.value })} className={inputCls} />
                  </Field>
                </div>
              </div>
            ))
          )}
          <SaveBar busy={busy} onSave={() => save("hero")} label="Save hero slides" />
        </Card>
      ) : null}

      {/* ── About ── */}
      {tab === "about" ? (
        <Card className="space-y-5 p-6">
          <Field label="Section image">
            <UploadField kind="image" folder="homepage" value={about.imageUrl} onChange={(url) => setAbout((a) => ({ ...a, imageUrl: url }))} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Title (English)">
              <input value={about.titleEn} onChange={(e) => setAbout((a) => ({ ...a, titleEn: e.target.value }))} className={inputCls} />
            </Field>
            <Field label="Title (Arabic)" dir="rtl">
              <input value={about.titleAr} onChange={(e) => setAbout((a) => ({ ...a, titleAr: e.target.value }))} className={inputCls} />
            </Field>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Text (English)">
              <textarea rows={5} value={about.textEn} onChange={(e) => setAbout((a) => ({ ...a, textEn: e.target.value }))} className={inputCls} />
            </Field>
            <Field label="Text (Arabic)" dir="rtl">
              <textarea rows={5} value={about.textAr} onChange={(e) => setAbout((a) => ({ ...a, textAr: e.target.value }))} className={inputCls} />
            </Field>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Bullet points (English)" hint="One point per line.">
              <textarea
                rows={5}
                value={(about.pointsEn ?? []).join("\n")}
                onChange={(e) =>
                  setAbout((a) => ({ ...a, pointsEn: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean) }))
                }
                className={inputCls}
              />
            </Field>
            <Field label="Bullet points (Arabic)" hint="One point per line." dir="rtl">
              <textarea
                rows={5}
                value={(about.pointsAr ?? []).join("\n")}
                onChange={(e) =>
                  setAbout((a) => ({ ...a, pointsAr: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean) }))
                }
                className={inputCls}
              />
            </Field>
          </div>
          <SaveBar busy={busy} onSave={() => save("about")} label="Save about section" />
        </Card>
      ) : null}

      {/* ── Why choose us ── */}
      {tab === "why_choose_us" ? (
        <Card className="space-y-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-stone2">The icon cards explaining why clients choose Decore.</p>
            <button
              type="button"
              className={btnGhost}
              onClick={() => whyOps.add({ icon: "Award", titleEn: "", titleAr: "", descEn: "", descAr: "" })}
            >
              <Plus className="h-4 w-4" /> Add item
            </button>
          </div>
          {whyItems.length === 0 ? (
            <p className="rounded-lg border border-dashed border-charcoal/15 px-4 py-8 text-center text-sm text-stone2">
              No items yet — add your strongest selling points.
            </p>
          ) : (
            whyItems.map((item, i) => (
              <div key={i} className="rounded-xl border border-charcoal/10 bg-ivory p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-gold-dark">Item #{i + 1}</span>
                  {removeBtn(() => whyOps.remove(i), `Remove item ${i + 1}`)}
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Icon">
                    <select value={item.icon} onChange={(e) => whyOps.update(i, { icon: e.target.value as WhyChooseUsItem["icon"] })} className={selectCls}>
                      {ICONS.map((ic) => (
                        <option key={ic} value={ic}>{ic}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Title (English)">
                    <input value={item.titleEn} onChange={(e) => whyOps.update(i, { titleEn: e.target.value })} className={inputCls} />
                  </Field>
                  <Field label="Title (Arabic)" dir="rtl">
                    <input value={item.titleAr} onChange={(e) => whyOps.update(i, { titleAr: e.target.value })} className={inputCls} />
                  </Field>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label="Description (English)">
                    <textarea rows={3} value={item.descEn} onChange={(e) => whyOps.update(i, { descEn: e.target.value })} className={inputCls} />
                  </Field>
                  <Field label="Description (Arabic)" dir="rtl">
                    <textarea rows={3} value={item.descAr} onChange={(e) => whyOps.update(i, { descAr: e.target.value })} className={inputCls} />
                  </Field>
                </div>
              </div>
            ))
          )}
          <SaveBar busy={busy} onSave={() => save("why_choose_us")} label="Save why-choose-us" />
        </Card>
      ) : null}

      {/* ── Stats ── */}
      {tab === "stats" ? (
        <Card className="space-y-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-stone2">Animated counters (e.g. 500+ projects, 15+ years).</p>
            <button
              type="button"
              className={btnGhost}
              onClick={() => statOps.add({ value: 0, suffix: "+", labelEn: "", labelAr: "" })}
            >
              <Plus className="h-4 w-4" /> Add counter
            </button>
          </div>
          {statItems.length === 0 ? (
            <p className="rounded-lg border border-dashed border-charcoal/15 px-4 py-8 text-center text-sm text-stone2">
              No counters yet — add your headline numbers.
            </p>
          ) : (
            statItems.map((item, i) => (
              <div key={i} className="rounded-xl border border-charcoal/10 bg-ivory p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-gold-dark">Counter #{i + 1}</span>
                  {removeBtn(() => statOps.remove(i), `Remove counter ${i + 1}`)}
                </div>
                <div className="grid gap-4 sm:grid-cols-4">
                  <Field label="Value">
                    <input
                      type="number"
                      min={0}
                      value={item.value}
                      onChange={(e) => statOps.update(i, { value: Number.parseInt(e.target.value || "0", 10) })}
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Suffix" hint="e.g. + or leave empty">
                    <input value={item.suffix} onChange={(e) => statOps.update(i, { suffix: e.target.value })} className={inputCls} />
                  </Field>
                  <Field label="Label (English)">
                    <input value={item.labelEn} onChange={(e) => statOps.update(i, { labelEn: e.target.value })} className={inputCls} />
                  </Field>
                  <Field label="Label (Arabic)" dir="rtl">
                    <input value={item.labelAr} onChange={(e) => statOps.update(i, { labelAr: e.target.value })} className={inputCls} />
                  </Field>
                </div>
              </div>
            ))
          )}
          <SaveBar busy={busy} onSave={() => save("stats")} label="Save statistics" />
        </Card>
      ) : null}

      {/* ── Testimonials ── */}
      {tab === "testimonials" ? (
        <Card className="space-y-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-stone2">Client quotes shown in the testimonial strip.</p>
            <button
              type="button"
              className={btnGhost}
              onClick={() =>
                testOps.add({ nameEn: "", nameAr: "", roleEn: "", roleAr: "", textEn: "", textAr: "", rating: 5 })
              }
            >
              <Plus className="h-4 w-4" /> Add testimonial
            </button>
          </div>
          {testimonials.length === 0 ? (
            <p className="rounded-lg border border-dashed border-charcoal/15 px-4 py-8 text-center text-sm text-stone2">
              No testimonials yet — add quotes from happy clients.
            </p>
          ) : (
            testimonials.map((t, i) => (
              <div key={i} className="rounded-xl border border-charcoal/10 bg-ivory p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-gold-dark">Testimonial #{i + 1}</span>
                  {removeBtn(() => testOps.remove(i), `Remove testimonial ${i + 1}`)}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Name (English)">
                    <input value={t.nameEn} onChange={(e) => testOps.update(i, { nameEn: e.target.value })} className={inputCls} />
                  </Field>
                  <Field label="Name (Arabic)" dir="rtl">
                    <input value={t.nameAr} onChange={(e) => testOps.update(i, { nameAr: e.target.value })} className={inputCls} />
                  </Field>
                  <Field label="Role (English)">
                    <input value={t.roleEn} onChange={(e) => testOps.update(i, { roleEn: e.target.value })} className={inputCls} placeholder="Villa Owner, Mishref" />
                  </Field>
                  <Field label="Role (Arabic)" dir="rtl">
                    <input value={t.roleAr} onChange={(e) => testOps.update(i, { roleAr: e.target.value })} className={inputCls} />
                  </Field>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label="Quote (English)">
                    <textarea rows={3} value={t.textEn} onChange={(e) => testOps.update(i, { textEn: e.target.value })} className={inputCls} />
                  </Field>
                  <Field label="Quote (Arabic)" dir="rtl">
                    <textarea rows={3} value={t.textAr} onChange={(e) => testOps.update(i, { textAr: e.target.value })} className={inputCls} />
                  </Field>
                </div>
                <div className="mt-4">
                  <Field label="Rating (1–5)">
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={t.rating}
                      onChange={(e) =>
                        testOps.update(i, { rating: Math.min(5, Math.max(1, Number.parseInt(e.target.value || "5", 10))) })
                      }
                      className={`${inputCls} !w-28`}
                    />
                  </Field>
                </div>
              </div>
            ))
          )}
          <SaveBar busy={busy} onSave={() => save("testimonials")} label="Save testimonials" />
        </Card>
      ) : null}

      {/* ── Promo banner (§4.6) ── */}
      {tab === "banner" ? (
        <Card className="space-y-5 p-6">
          <p className="text-sm text-stone2">
            The promotional CTA strip rendered on the homepage between the statistics and latest
            projects sections. Leave the title empty to hide the banner.
          </p>
          <Field label="Background image">
            <UploadField
              kind="image"
              folder="homepage"
              value={banner.imageUrl}
              onChange={(url) => setBanner((b) => ({ ...b, imageUrl: url }))}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Eyebrow (English)">
              <input value={banner.eyebrowEn} onChange={(e) => setBanner((b) => ({ ...b, eyebrowEn: e.target.value }))} className={inputCls} />
            </Field>
            <Field label="Eyebrow (Arabic)" dir="rtl">
              <input value={banner.eyebrowAr} onChange={(e) => setBanner((b) => ({ ...b, eyebrowAr: e.target.value }))} className={inputCls} />
            </Field>
            <Field label="Title (English)">
              <input value={banner.titleEn} onChange={(e) => setBanner((b) => ({ ...b, titleEn: e.target.value }))} className={inputCls} />
            </Field>
            <Field label="Title (Arabic)" dir="rtl">
              <input value={banner.titleAr} onChange={(e) => setBanner((b) => ({ ...b, titleAr: e.target.value }))} className={inputCls} />
            </Field>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Text (English)">
              <textarea rows={4} value={banner.textEn} onChange={(e) => setBanner((b) => ({ ...b, textEn: e.target.value }))} className={inputCls} />
            </Field>
            <Field label="Text (Arabic)" dir="rtl">
              <textarea rows={4} value={banner.textAr} onChange={(e) => setBanner((b) => ({ ...b, textAr: e.target.value }))} className={inputCls} />
            </Field>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="CTA label (English)">
              <input value={banner.ctaLabelEn} onChange={(e) => setBanner((b) => ({ ...b, ctaLabelEn: e.target.value }))} className={inputCls} />
            </Field>
            <Field label="CTA label (Arabic)" dir="rtl">
              <input value={banner.ctaLabelAr} onChange={(e) => setBanner((b) => ({ ...b, ctaLabelAr: e.target.value }))} className={inputCls} />
            </Field>
            <Field label="CTA link" hint="Site path, e.g. /quote — the locale prefix is added automatically.">
              <input value={banner.ctaLink} onChange={(e) => setBanner((b) => ({ ...b, ctaLink: e.target.value }))} className={inputCls} dir="ltr" placeholder="/quote" />
            </Field>
          </div>
          <SaveBar busy={busy} onSave={() => save("banner")} label="Save promo banner" />
        </Card>
      ) : null}
    </div>
  );
}

function SaveBar({ busy, onSave, label }: { busy: boolean; onSave: () => void; label: string }) {
  return (
    <div className="flex justify-end border-t border-charcoal/10 pt-5">
      <button type="button" disabled={busy} onClick={onSave} className={btnPrimary}>
        {busy ? <Spinner /> : <Save className="h-4 w-4" />}
        {busy ? "Saving…" : label}
      </button>
    </div>
  );
}
