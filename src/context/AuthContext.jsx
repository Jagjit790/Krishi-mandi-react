import { useCallback, useEffect, useState } from "react";
import {
  clearAuthToken,
  fetchCurrentFarmer,
  getAuthToken,
  requestLoginOtp,
  setAuthToken,
  signupFarmer,
  updateFarmerProfile,
  verifyLoginOtp,
} from "../services/backendApi";
import { AuthContext } from "./contextObjects";

/**
 * AuthProvider manages JWT-backed farmer sessions and syncs farmer profiles
 * with the Express + MongoDB backend.
 */
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getAuthToken()));

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setAuthLoading(false);
      return;
    }

    let cancelled = false;

    fetchCurrentFarmer()
      .then((data) => {
        if (!cancelled) {
          setCurrentUser(data.farmer);
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearAuthToken();
          setCurrentUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setAuthLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const registerFarmer = useCallback(async (formData) => {
    const data = await signupFarmer(formData);
    return { farmer: data.farmer, token: data.token };
  }, []);

  const requestOtp = useCallback(async (krishiId) => {
    return requestLoginOtp(krishiId);
  }, []);

  const verifyOtpAndLogin = useCallback(async ({ krishiId, otp }) => {
    const data = await verifyLoginOtp({ krishiId, otp });
    setAuthToken(data.token);
    setCurrentUser(data.farmer);
    return data.farmer;
  }, []);

  const loginWithToken = useCallback((farmer, token) => {
    if (token) {
      setAuthToken(token);
    }
    setCurrentUser(farmer);
  }, []);

  const refreshProfile = useCallback(async () => {
    const data = await fetchCurrentFarmer();
    setCurrentUser(data.farmer);
    return data.farmer;
  }, []);

  const updateProfile = useCallback(async (updatedData) => {
    const data = await updateFarmerProfile(updatedData);
    setCurrentUser(data.farmer);
    return data.farmer;
  }, []);

  const logout = useCallback(() => {
    clearAuthToken();
    setCurrentUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: Boolean(currentUser),
        authLoading,
        registerFarmer,
        requestOtp,
        verifyOtpAndLogin,
        loginWithToken,
        refreshProfile,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
