import { HeroSection } from "@/shared/components/marketing/HeroSection";
import { LandingAnimatedSections } from "@/shared/components/marketing/LandingAnimatedSections";
import {
  BRAND_FEATURES,
  HOW_IT_WORKS_STEPS,
  PREVIEW_ORDERS,
} from "@/shared/content/marketing";

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <LandingAnimatedSections
        steps={HOW_IT_WORKS_STEPS}
        features={BRAND_FEATURES}
        previewOrders={PREVIEW_ORDERS}
      />
    </>
  );
}
