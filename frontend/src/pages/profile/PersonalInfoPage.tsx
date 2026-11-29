import { memo, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { fullNameSchema, phoneNumberSchema } from "../../schemas/authSchemas";
import AuthInput from "../../components/inputs/AuthInput";
import Avatar from "../../components/dashboard/Avatar";
import Button from "../../components/buttons/Button";
import SubPageLayout from "../../components/layout/SubPageLayout";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import toast from "react-hot-toast";

function PersonalInfoPage() {
  const { data: user } = useCurrentUser();
  const fileRef = useRef<HTMLInputElement>(null);
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phoneNumber || "");
  const email = user?.email || "";
  const isBvnVerified = user?.bvnVerified || false;

  const [errors, setErrors] = useState({ fullName: "", phone: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const hasChanges =
    fullName.trim() !== (user?.fullName || "") ||
    phone.trim() !== (user?.phoneNumber || "");

  function handleAvatarClick() {
    fileRef.current?.click();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.[0]) return;
    toast.error("Profile picture updates are not available yet");
    e.target.value = "";
  }

  function handleFullNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFullName(e.target.value);
    setErrors((prev) => ({ ...prev, fullName: "" }));
    setSaved(false);
  }

  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    setPhone(e.target.value.replace(/\D/g, ""));
    setErrors((prev) => ({ ...prev, phone: "" }));
    setSaved(false);
  }

  function handleSave() {
    const nameResult = fullNameSchema.safeParse({ fullName });
    const phoneResult = phoneNumberSchema.safeParse({ phone });

    if (!nameResult.success || !phoneResult.success) {
      setErrors({
        fullName: nameResult.success
          ? ""
          : nameResult.error.issues[0]?.message || "",
        phone: phoneResult.success
          ? ""
          : phoneResult.error.issues[0]?.message || "",
      });
      return;
    }

    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      toast.error("Profile updates are not available yet");
    }, 1500);
  }

  return (
    <SubPageLayout title="Edit Profile">
      <div className="mb-8 flex justify-center">
        <Avatar
          name={fullName}
          profilePicture=""
          size="xl"
          editable
          onEditClick={handleAvatarClick}
        />
        {/* Profile picture */}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          autoComplete="off"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      <div className="space-y-4">
        {/* Full name */}
        <AuthInput
          label="Full name"
          icon="solar:user-linear"
          name="fullName"
          type="text"
          placeholder="Enter your full name"
          backgroundColor="bg-gray-lightest"
          value={fullName}
          readOnly={isBvnVerified}
          onChange={handleFullNameChange}
          error={errors.fullName}
        />

        {/* Phone number */}
        <AuthInput
          label="Phone number"
          icon="solar:phone-linear"
          name="phone"
          type="tel"
          placeholder="Enter your phone number"
          backgroundColor="bg-gray-lightest"
          value={phone}
          readOnly={isBvnVerified}
          onChange={handlePhoneChange}
          error={errors.phone}
        />

        <div>
          {/* Email */}
          <AuthInput
            label="Email"
            icon="solar:letter-linear"
            name="email"
            type="email"
            placeholder="—"
            backgroundColor="bg-gray-lightest"
            value={email}
            readOnly
            onChange={() => {}}
          />
        </div>
      </div>
      {isBvnVerified ? (
        <div className="mt-5 rounded-2xl border border-gray-lightest bg-gray-extra-light px-3 py-2">
          <p className="text-xs leading-relaxed text-gray-semi-dark">
            Your identity has been verified. To update your personal
            information, please contact our support team.
          </p>
        </div>
      ) : (
        <div className="mt-6">
          <Button
            label={saved ? "Saved" : "Save changes"}
            htmlType="button"
            loading={isLoading}
            disabled={!hasChanges || isLoading}
            onClick={handleSave}
          />
        </div>
      )}
    </SubPageLayout>
  );
}

export default memo(PersonalInfoPage);
