import React from "react";
import MemoryGridGame from "../components/cognitive/MemoryGridGame";

export default function MemoryChallenge() {
  return (
    <div className="flex-1 p-4 md:p-8 flex flex-col justify-center items-center">
      <MemoryGridGame isStandalone={true} />
    </div>
  );
}
