import { useState } from "react";
import { initialSampleFarmers } from "../data/sampleFarmers";
import { AuthContext } from "./contextObjects";

/**
 * AuthProvider stores the in-memory demo farmer directory and current logged-in farmer
 * purely in React state (no backend database or real authentication).
 */
export function AuthProvider({ children }) {
  const [farmers, setFarmers] = useState(initialSampleFarmers);
  const [currentUser, setCurrentUser] = useState(null);

  const findFarmerByKrishiId = (krishiId) => {
    const cleanId = String(krishiId || "").trim().toUpperCase();
    return farmers.find((farmer) => farmer.krishiId === cleanId) || null;
  };

  const registerFarmer = (formData) => {
    const randomDigits = Math.floor(100000 + Math.random() * 900000);
    const krishiId = `KID-${randomDigits}`;

    const newFarmer = {
      id: `farmer-${Date.now()}`,
      krishiId,
      name: formData.name.trim(),
      state: formData.state.trim(),
      district: formData.district.trim(),
      block: formData.block.trim(),
      village: formData.village.trim(),
      pincode: formData.pincode.trim(),
      gmail: formData.gmail.trim(),
      whatsapp: formData.whatsapp.trim(),
    };

    // Immutable state update using spread syntax
    setFarmers((prev) => [newFarmer, ...prev]);
    return newFarmer;
  };

  const loginFarmer = (farmer) => {
    setCurrentUser(farmer);
  };

  const updateProfile = (updatedData) => {
    if (!currentUser) return;

    const updatedFarmer = {
      ...currentUser,
      ...updatedData,
    };

    setCurrentUser(updatedFarmer);
    setFarmers((prev) =>
      prev.map((item) =>
        item.krishiId === currentUser.krishiId ? updatedFarmer : item
      )
    );
  };

  const logout = () => {
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        farmers,
        currentUser,
        isAuthenticated: Boolean(currentUser),
        findFarmerByKrishiId,
        registerFarmer,
        loginFarmer,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
