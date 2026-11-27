import { useContext } from "react";
import { CropsContext } from "../context/contextObjects";

export function useTrackedCrops() {
  const context = useContext(CropsContext);
  if (!context) {
    throw new Error("useTrackedCrops must be used inside a CropsProvider");
  }
  return context;
}
