import { memo } from "react";
import { Outlet, useOutletContext } from "react-router-dom";
import BottomNav from "../dashboard/BottomNav";

function DashboardWithNavLayout() {
  const context = useOutletContext();

  return (
    <div className="flex min-h-full flex-col">
      <div
        className="min-w-0 flex-1"
        style={{ paddingBottom: "calc(4rem + env(safe-area-inset-bottom))" }}
      >
        <Outlet context={context} />
      </div>
      <BottomNav />
    </div>
  );
}

export default memo(DashboardWithNavLayout);
