import { useState } from "react";
import { indianStates, punjabDistricts } from "../../data/districts";
import { farmerProfileSchema } from "../../utils/validationSchemas";
import FormField from "../../components/FormField";

const inputClass =
  "min-h-12 w-full rounded-xl border border-[#DCE4D6] bg-[#F9F8F2] px-4 text-sm text-[#203B2B] outline-none focus:border-[#245B3F] focus:ring-2 focus:ring-[#A9C5A0]";

export default function ProfileEditForm({
  user,
  saving = false,
  onSave,
  onCancel,
}) {
  const [formData, setFormData] = useState({
    name: user.name || "",
    state: user.state || "Punjab",
    district: user.district || "Ludhiana",
    block: user.block || "",
    village: user.village || "",
    pincode: user.pincode || "",
    gmail: user.gmail || "",
    whatsapp: user.whatsapp || "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsed = farmerProfileSchema.safeParse(formData);

    if (!parsed.success) {
      const fieldErrors = {};
      parsed.error.errors.forEach((err) => {
        const key = err.path[0];
        if (!fieldErrors[key]) fieldErrors[key] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    await onSave(parsed.data);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-3xl border border-[#DCE4D6] bg-white p-6 shadow-lg sm:p-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E6DA] pb-4">
        <div>
          <h2 className="text-2xl font-bold text-[#203B2B]">
            Edit Farmer Profile
          </h2>
          <p className="mt-1 text-sm text-[#607064]">
            Update your details in MongoDB (Krishi ID {user.krishiId} remains fixed).
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <FormField label="Full Name" htmlFor="pe-name" required error={errors.name}>
          <input
            id="pe-name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            className={inputClass}
          />
        </FormField>

        <FormField label="State" htmlFor="pe-state" required error={errors.state}>
          <select
            id="pe-state"
            name="state"
            value={formData.state}
            onChange={handleChange}
            className={inputClass}
          >
            {indianStates.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="District" htmlFor="pe-district" required error={errors.district}>
          {formData.state === "Punjab" ? (
            <select
              id="pe-district"
              name="district"
              value={formData.district}
              onChange={handleChange}
              className={inputClass}
            >
              {punjabDistricts.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          ) : (
            <input
              id="pe-district"
              name="district"
              type="text"
              value={formData.district}
              onChange={handleChange}
              className={inputClass}
            />
          )}
        </FormField>

        <FormField
          label="Block / Tehsil"
          htmlFor="pe-block"
          required
          error={errors.block}
        >
          <input
            id="pe-block"
            name="block"
            type="text"
            value={formData.block}
            onChange={handleChange}
            className={inputClass}
          />
        </FormField>

        <FormField
          label="Village Name"
          htmlFor="pe-village"
          required
          error={errors.village}
        >
          <input
            id="pe-village"
            name="village"
            type="text"
            value={formData.village}
            onChange={handleChange}
            className={inputClass}
          />
        </FormField>

        <FormField
          label="PIN Code"
          htmlFor="pe-pincode"
          required
          error={errors.pincode}
        >
          <input
            id="pe-pincode"
            name="pincode"
            type="text"
            maxLength={6}
            value={formData.pincode}
            onChange={handleChange}
            className={`${inputClass} font-mono`}
          />
        </FormField>

        <FormField
          label="Gmail Address (Optional)"
          htmlFor="pe-gmail"
          error={errors.gmail}
        >
          <input
            id="pe-gmail"
            name="gmail"
            type="email"
            value={formData.gmail}
            onChange={handleChange}
            placeholder="Optional"
            className={inputClass}
          />
        </FormField>

        <FormField
          label="WhatsApp Number (Optional)"
          htmlFor="pe-whatsapp"
          error={errors.whatsapp}
        >
          <input
            id="pe-whatsapp"
            name="whatsapp"
            type="tel"
            maxLength={10}
            value={formData.whatsapp}
            onChange={handleChange}
            placeholder="Optional"
            className={`${inputClass} font-mono`}
          />
        </FormField>
      </div>

      <div className="mt-7 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-[#245B3F] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#19442D] disabled:cursor-wait disabled:opacity-60"
        >
          {saving ? "Saving Changes..." : "Save Profile Changes"}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={onCancel}
          className="rounded-xl border border-[#C8D6BF] bg-white px-6 py-3 text-sm font-semibold text-[#203B2B] transition hover:bg-[#F5F1E6] disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
