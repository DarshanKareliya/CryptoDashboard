import React, { useContext } from "react";
import { Bell } from "lucide-react";
import { AppContext } from "../context/AppContext";
import QuickConverter from "./QuickConverter";

export default function AlertSidebar({ coins }) {
  const { user, watchlist } = useContext(AppContext);

  // if (!user) {
  //   return (
  //     <div className="p-6 bg-[#1e293b] rounded-2xl border border-gray-800 text-center">
  //       <p className="text-sm text-gray-400">Login to access tools.</p>
  //     </div>
  //   );
  // }

  return (
    <div className="space-y-6">
      <div className="p-6 bg-[#1e293b] rounded-2xl border border-gray-800 shadow-sm">
        <h3 className="font-bold flex text-white items-center gap-2 mb-4">
          <Bell size={18} className="text-yellow-500" /> Watch List
        </h3>

        <div className="space-y-2 text-gray-300">
          {watchlist.length > 0 ? (
            watchlist.map((coin) => (
              <div
                key={coin}
                className="flex justify-between p-2 bg-[#0f172a] rounded-lg text-xs"
              >
                <span className="capitalize font-bold">{coin}</span>
                <span className="text-blue-400">Tracking...</span>
              </div>
            ))
          ) : (
            <p className="text-[12px] text-gray-500">No coins in watchlist.</p>
          )}
        </div>
      </div>

      <QuickConverter coins={coins} />
    </div>
  );
}