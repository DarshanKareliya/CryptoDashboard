import React from "react";
import QuickConverter from "./QuickConverter";
import Alert from "./Alert";
import Watchlist from "./Watchlist";

export default function AlertSidebar({ coins }) {
  return (
    <div className="space-y-6">
      <Watchlist coins={coins} />
      <QuickConverter coins={coins} />
      <Alert coins={coins} />
    </div>
  );
}