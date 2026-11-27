import FrontNavbar from "@/components/FrontNavbar";
import FrontFooter from "@/components/FrontFooter";
import GuestCalculatorClient from "@/components/GuestCalculatorClient";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function GuestCalculatorPage() {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen bg-[#f7f5f0] text-[#1f1b16]">
      <FrontNavbar />
      <GuestCalculatorClient userRole={user?.role ?? null} />
      <FrontFooter />
    </div>
  );
}
