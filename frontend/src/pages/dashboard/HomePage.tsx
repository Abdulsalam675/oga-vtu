import { memo, useState } from "react";

import CompleteProfileModal from "../../components/modals/CompleteProfileModal";
import Header from "../../components/dashboard/Header";
import BalanceCard from "../../components/dashboard/BalanceCard";
import QuickActions from "../../components/dashboard/QuickActions";
import RecentTransactions from "../../components/dashboard/RecentTransactions";
import { useTransactions } from "../../context/TransactionsContext";
import { useCurrentUser } from "../../hooks/useCurrentUser";

function HomePage() {
  const { data: user, isLoading } = useCurrentUser();
  const { balance } = useTransactions();
  const [hideAmount, setHideAmount] = useState(false);
  const profileCompleted = user?.profileCompleted ?? false;
  const [showCompleteProfile, setShowCompleteProfile] = useState(
    profileCompleted ? false : true,
  );

  const BvnVerified = user?.bvnVerified ?? false;
  const firstName = user?.fullName?.split(" ")[0] ?? "User";

  function handleToggleHideAmount() {
    setHideAmount(!hideAmount);
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-6 pt-20">
      <Header
        firstName={firstName}
        profileComplete={profileCompleted}
        profilePicture=""
      />
      <BalanceCard
        balance={balance}
        isLoading={isLoading}
        hideAmount={hideAmount}
        setHideAmount={handleToggleHideAmount}
        showProfileBanner={!profileCompleted}
        BvnVerified={BvnVerified}
        profileComplete={profileCompleted}
        onBannerClick={() => setShowCompleteProfile(true)}
      />

      <QuickActions profileComplete={profileCompleted} />

      <RecentTransactions hideAmount={hideAmount} />

      <CompleteProfileModal
        open={showCompleteProfile}
        onClose={() => setShowCompleteProfile(false)}
      />
    </div>
  );
}

export default memo(HomePage);
