import { CapabilitiesSection } from "../landing/components/CapabilitiesSection";
import { FaqSection } from "../landing/components/FaqSection";
import { FinalCta } from "../landing/components/FinalCta";
import { Hero } from "../landing/components/Hero";
import { HeroScene } from "../landing/motion/HeroScene";
import { JourneyChooserProvider } from "../landing/components/JourneyChooserProvider";
import { JourneySection } from "../landing/components/JourneySection";
import { MatchingPreview } from "../landing/components/MatchingPreview";
import { MotionLayer } from "../landing/motion/MotionLayer";
import { NoticeButton } from "../landing/components/NoticeButton";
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

export default function Home() {
  return (
    <PrototypeNoticeProvider>
      <JourneyChooserProvider>
        <a className="skip" href="#main">
          {copy.skipLink}
        </a>
        <ReadingProgress />
        <SiteHeader />
        <main id="main">
          <Hero />
          <ValueRibbon />
          <PetShowcase />
          <JourneySection
            journey={adoptionJourney}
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
              <NoticeButton action="intake-request" className="btn">
                {copy.journeys.intakeCta} <span aria-hidden="true">↗</span>
              </NoticeButton>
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
