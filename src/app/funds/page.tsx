import { ProtectedRoute } from "@/components/auth/protected-route";
import { FundingView } from "@/components/funds/funding-view";

export const metadata = {
  title: "Funding | OneDrop",
};

export const instant = false;

export default function FundsPage() {
  return (
    <ProtectedRoute>
      <FundingView />
    </ProtectedRoute>
  );
}
