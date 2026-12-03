import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import ProfileDetails from "../features/profile/ProfileDetails";
import ProfileEditForm from "../features/profile/ProfileEditForm";

export default function ProfilePage() {
  const navigate = useNavigate();
  const { currentUser, refreshProfile, updateProfile, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    refreshProfile().catch(() => {
      // ProtectedRoute handles invalid/expired sessions if token fails
    });
  }, [refreshProfile]);

  if (!currentUser) return null;

  const handleSave = async (updatedData) => {
    setSaving(true);
    setSaveError("");
    try {
      await updateProfile(updatedData);
      setIsEditing(false);
      setSaveMessage("Profile details updated in MongoDB!");
      setTimeout(() => setSaveMessage(""), 3500);
    } catch (err) {
      setSaveError(err.message || "Unable to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#C8D6BF] bg-white/70 px-3.5 py-1 text-xs font-semibold text-[#56815D]">
            <span className="h-2 w-2 rounded-full bg-[#245B3F]" />
            Verified Farmer Account
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Farmer Profile
          </h1>
          <p className="mt-1 text-sm text-[#607064]">
            View and update your farmer profile stored in MongoDB.
          </p>
        </div>
      </div>

      {saveMessage && (
        <div
          role="status"
          className="mt-5 rounded-xl border border-[#A9C5A0] bg-[#EAF2E6] px-4 py-3 text-sm font-semibold text-[#245B3F]"
        >
          ✓ {saveMessage}
        </div>
      )}

      {saveError && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          {saveError}
        </div>
      )}

      <div className="mt-6">
        {isEditing ? (
          <ProfileEditForm
            user={currentUser}
            saving={saving}
            onSave={handleSave}
            onCancel={() => {
              setIsEditing(false);
              setSaveError("");
            }}
          />
        ) : (
          <ProfileDetails
            user={currentUser}
            onStartEdit={() => {
              setSaveError("");
              setIsEditing(true);
            }}
            onLogout={handleLogout}
          />
        )}
      </div>
    </section>
  );
}
