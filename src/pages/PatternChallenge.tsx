import React from "react";
import PatternCompletionGame from "../components/cognitive/PatternCompletionGame";

export default function PatternChallenge() {
  return (
    <div className="flex-1 p-4 md:p-8 flex flex-col justify-center items-center">
      <PatternCompletionGame isStandalone={true} />
    </div>
  );
}
