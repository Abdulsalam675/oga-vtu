import { memo, useState } from "react";
import { Icon } from "@iconify/react";
import FundWalletModal from "../modals/FundWalletModal";
import toast from "react-hot-toast";
import KycRequiredModal from "../modals/KycRequiredModal";

interface BalanceCardProps {
  balance?: number;
  isLoading?: boolean;
  onFundClick?: () => void;
  showProfileBanner?: boolean;
  onBannerClick?: () => void;
  setHideAmount: () => void;
  hideAmount: boolean;
  profileComplete: boolean;
  BvnVerified: boolean;
}

function BalanceSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading balance"
      className="h-8 w-24 animate-pulse rounded-md bg-white/30 md:h-9 md:w-30"
    />
  );
}
function BalanceCard({
  balance = 0,
  isLoading = false,
  showProfileBanner = false,
  onBannerClick,
  hideAmount,
  setHideAmount,
  profileComplete = false,
  BvnVerified = false,
}: BalanceCardProps) {
  const [showFundModal, setShowFundModal] = useState(false);
  const [showBVNSheet, setShowBVNSheet] = useState(false);

  function handleFundClick() {
    if (!profileComplete) {
      toast.error("Complete your profile to continue");
      return;
    }

    if (!BvnVerified) {
      setShowBVNSheet(true);
      return;
    }

    setShowFundModal(true);
  }

  const formattedBalance = new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
  }).format(balance);

  return (
    <div className="relative w-full min-w-0 max-w-full">
      {showProfileBanner && (
        <div
          onClick={onBannerClick}
          className="-mb-5 flex min-w-0 cursor-pointer items-center justify-between gap-2 rounded-t-2xl border border-amber-100 bg-amber-50 px-3 pt-3 pb-8 transition-colors hover:bg-amber-100/80 sm:px-4"
        >
          <div className="flex min-w-0 items-center gap-2">
            <Icon
              icon="solar:shield-warning-bold"
              className="h-4 w-4 shrink-0 text-amber-600"
            />
            <span className="truncate text-xs font-semibold text-amber-700">
              Complete your profile to unlock all features
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1 text-xs font-bold text-amber-700">
            <span>Complete</span>
            <Icon icon="solar:alt-arrow-right-linear" className="h-3.5 w-3.5" />
          </div>
        </div>
      )}
      <section className="relative z-10 w-full min-w-0 max-w-full overflow-hidden rounded-2xl bg-primary p-4 text-white shadow-lg sm:p-5 md:p-6">
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/11" />
        <div className="absolute -bottom-10 -left-10 h-28 w-28 rounded-full bg-white/7" />
        <div className="relative min-w-0">
          <div className="mb-2 flex min-w-0 items-start justify-between gap-2 sm:gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <p className="min-w-0 text-xs font-medium text-white/83 sm:text-sm">
                Wallet balance
              </p>
              <button
                type="button"
                onClick={setHideAmount}
                disabled={isLoading}
                aria-label={hideAmount ? "Hide balance" : "Show balance"}
                className="cursor-pointer transition-opacity hover:opacity-82 disabled:opacity-40"
              >
                <Icon
                  icon={hideAmount ? "mdi:eye-off" : "solar:eye-bold"}
                  className="h-5 w-5 text-white/76"
                />
              </button>
            </div>
            <button
              type="button"
              onClick={handleFundClick}
              className="flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-white px-3 py-2 text-xs font-semibold text-primary transition-opacity hover:opacity-90 sm:gap-1.5 sm:px-4 sm:text-sm"
            >
              <Icon icon="solar:add-circle-linear" className="h-4 w-4" />
              Fund
            </button>
          </div>

          {isLoading ? (
            <BalanceSkeleton />
          ) : (
            <p
              className="max-w-full min-w-0 text-[clamp(1.125rem,6vw,1.875rem)] font-extrabold leading-tight tracking-tight tabular-nums"
              style={{ overflowWrap: "anywhere" }}
              title={hideAmount ? undefined : formattedBalance}
            >
              {hideAmount ? (
                <span className="text-lg tracking-[0.2em] md:text-xl">
                  ••••
                </span>
              ) : (
                formattedBalance
              )}
            </p>
          )}
        </div>
      </section>
      <KycRequiredModal
        open={showBVNSheet}
        onClose={() => setShowBVNSheet(false)}
      />
      <FundWalletModal
        open={showFundModal}
        onClose={() => setShowFundModal(false)}
      />
    </div>
  );
}

export default memo(BalanceCard);
