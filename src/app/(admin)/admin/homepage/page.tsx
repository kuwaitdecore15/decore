import type { Metadata } from "next";
import { getHomepageContent } from "@/lib/data";
import type { HomepageContentMap } from "@/lib/content-types";
import { PageHeader } from "@/components/admin/ui";
import HomepageEditor from "@/components/admin/homepage-editor";

export const metadata: Metadata = {
  title: "Homepage Content",
  robots: { index: false, follow: false },
};

export default async function AdminHomepagePage() {
  const [hero, about, why, stats, testimonials, banner] = await Promise.all([
    getHomepageContent("hero"),
    getHomepageContent("about"),
    getHomepageContent("why_choose_us"),
    getHomepageContent("stats"),
    getHomepageContent("testimonials"),
    getHomepageContent("banner"),
  ]);

  const sections: HomepageContentMap = {
    hero,
    about,
    why_choose_us: why,
    stats,
    testimonials,
    banner,
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Homepage Content"
        description="Edit each section of the public homepage. Changes go live immediately after saving."
      />
      <HomepageEditor sections={sections} />
    </div>
  );
}
