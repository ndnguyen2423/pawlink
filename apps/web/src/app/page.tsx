import { CapabilitiesSection } from "../landing/components/CapabilitiesSection";
import { FaqSection } from "../landing/components/FaqSection";
import { FinalCta } from "../landing/components/FinalCta";
import { Hero } from "../landing/components/Hero";
import { HeroScene } from "../landing/motion/HeroScene";
import { JourneyChooserProvider } from "../landing/components/JourneyChooserProvider";
import { JourneySection } from "../landing/components/JourneySection";
import { MatchingPreview } from "../landing/components/MatchingPreview";
import { MotionLayer } from "../landing/motion/MotionLayer";
import { getActor } from "./_auth/session";
import { PublicHeader } from "./_components/public-chrome";
import { intakeDestination } from "./_components/navigation";
import { PetShowcase } from "../landing/components/PetShowcase";
import { copy } from "../landing/content/copy";
import { adoptionJourney, intakeJourney } from "../landing/content/journeys";
import { PrototypeNoticeProvider } from "../landing/components/PrototypeNoticeProvider";
import { ReadingProgress } from "../landing/components/ReadingProgress";
import { SectionFocus } from "../landing/components/SectionFocus";
import { SiteFooter } from "../landing/components/SiteFooter";
import { SiteHeader } from "../landing/components/SiteHeader";
import { StorySection } from "../landing/components/StorySection";
import { ValueRibbon } from "../landing/components/ValueRibbon";

export default async function Home() {
  const actor = await getActor();
  return (
    <PrototypeNoticeProvider>
      <JourneyChooserProvider>
        <a className="skip" href="#main">
          {copy.skipLink}
        </a>
        <ReadingProgress />
        {actor ? <PublicHeader actor={actor} /> : <SiteHeader />}
        <main id="main">
          <Hero />
          <ValueRibbon />
          <PetShowcase />
          <JourneySection
            journey={adoptionJourney}
            cta={
              <a className="btn" href="/discover">
                Khám phá thú cưng ↗
              </a>
            }
            eyebrow={copy.journeys.adoptionEyebrow}
            tone="cream"
            art={{
              src: "/landing/images/art-accessories.webp",
              width: 415,
              height: 360,
            }}
          />
          <JourneySection
            journey={intakeJourney}
            eyebrow={copy.journeys.intakeEyebrow}
            art={{
              src: "/landing/images/art-bowl.webp",
              width: 375,
              height: 278,
            }}
            cta={
              <a href={intakeDestination(actor)} className="btn">
                {actor?.role === "Staff"
                  ? "Quản lý tiếp nhận"
                  : copy.journeys.intakeCta}{" "}
                <span aria-hidden="true">↗</span>
              </a>
            }
          />
          <CapabilitiesSection />
          <MatchingPreview />
          <StorySection />
          <FaqSection />
          <FinalCta />
        </main>
        <SiteFooter />
        <SectionFocus />
        <MotionLayer />
        <HeroScene />
      </JourneyChooserProvider>
    </PrototypeNoticeProvider>
  );
}
