import { Suspense } from "react";
import { PriserContent } from "./priser-content";

export default function PriserPage() {
  return (
    <Suspense>
      <PriserContent />
    </Suspense>
  );
}
