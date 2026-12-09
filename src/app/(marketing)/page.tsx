import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth";
import { HeroSection } from "@/shared/components/marketing/HeroSection";
import { LandingAnimatedSections } from "@/shared/components/marketing/LandingAnimatedSections";
import {
  BRAND_FEATURES,
  HOW_IT_WORKS_STEPS,
  PREVIEW_ORDERS,
} from "@/shared/content/marketing";

export default async function LandingPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/dashboard");
  }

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
