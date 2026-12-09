import {
  DESIGN_COLOR_GROUPS,
  DESIGN_COURIER_OPTIONS,
  DESIGN_DEMO_STATS,
  DESIGN_RECONCILE_STEPS,
  DESIGN_SAMPLE_FILE,
  DESIGN_STATUS_PILLS,
} from "@/shared/mock/design-tokens";
import { DesignShowcaseClient } from "./DesignShowcaseClient";

export default function DesignFoundationPage() {
  return (
    <DesignShowcaseClient
      colorGroups={DESIGN_COLOR_GROUPS}
      statusPills={DESIGN_STATUS_PILLS}
      demoStats={DESIGN_DEMO_STATS}
      courierOptions={DESIGN_COURIER_OPTIONS}
      reconcileSteps={DESIGN_RECONCILE_STEPS}
      sampleFile={DESIGN_SAMPLE_FILE}
    />
  );
}
