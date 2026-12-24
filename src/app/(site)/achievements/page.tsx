import type { Metadata } from "next";
import { getContent } from "@/services/content";
import { DimHero } from "@/components/dimensions/DimHero";
import { NextDimension } from "@/components/dimensions/NextDimension";
import { AchievementsShowcase } from "@/components/portfolio/AchievementsShowcase";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Achievements",
  description: "Certificates and verified credentials of Medapati Uday Sai Reddy across cloud infrastructure, prompt engineering, agile software engineering and database management systems.",
  alternates: { canonical: "/achievements" },
};

export default async function Achievements() {
  const c = await getContent();
  return (
    <>
      <DimHero id="achievements">
        <p>Certificates and credentials I have earned across cloud infrastructure, prompt engineering, agile software engineering and database management systems.</p>
        <p className="mt-4 text-base text-mute">Each certificate below links back to its issuer so you can verify it yourself.</p>
      </DimHero>
      <section id="credentials" className="solid relative border-t border-line py-16 md:py-28" aria-labelledby="credentials-title">
        <div className="wrap">
          <AchievementsShowcase items={c.certificates} />
        </div>
      </section>
      <NextDimension from="achievements" />
    </>
  );
}
