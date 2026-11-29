import { useState, memo, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import AuthFormLayout from "../../components/layout/AuthFormLayout";
import AuthInput from "../../components/inputs/AuthInput";
import GeneralError from "../../components/feedback/GeneralError";
import { resetPasswordSchema } from "../../schemas/authSchemas";
import { api } from "../../api/axios";
import { useSignupStore } from "../../stores/useSignupStore";

function ResetPassword() {
  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [generalError, setGeneralError] = useState("");
  const resetCompleted = useRef(false);
  const navigate = useNavigate();
  const verifiedEmailUuid = useSignupStore((state) => state.verifiedEmailUuid);
  const resetAuthFlow = useSignupStore((state) => state.resetAuthFlow);

  useEffect(() => {
    if (!resetCompleted.current && !verifiedEmailUuid) {
      navigate("/forgot-password", { replace: true });
    }
  }, [verifiedEmailUuid, navigate]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setGeneralError("");
  }

  function handleBlur(e: React.FocusEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    if (name === "newPassword") {
      const fieldSchema = resetPasswordSchema.shape.newPassword;
      const result = fieldSchema.safeParse(value);
      if (!result.success) {
        setErrors((prev) => ({
          ...prev,
          newPassword:
            "Password must have: 8+ characters, uppercase letter, number, special character",
        }));
      } else {
        setErrors((prev) => ({ ...prev, newPassword: "" }));
      }
    }

    if (name === "confirmPassword") {
      setErrors((prev) => ({ ...prev, confirmPassword: "" }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isLoading || !verifiedEmailUuid) return;

    const finalCheck = resetPasswordSchema.safeParse(formData);

    if (!finalCheck.success) {
      const formattedErrors = finalCheck.error.flatten().fieldErrors;
      setErrors({
        newPassword: formattedErrors.newPassword?.[0] || "",
        confirmPassword: formattedErrors.confirmPassword?.[0] || "",
      });
      return;
    }

    setIsLoading(true);
    setGeneralError("");
    try {
      await api.post("/auth/reset-password", {
        password: finalCheck.data.newPassword,
        verified_email_uuid: verifiedEmailUuid,
      });

      resetCompleted.current = true;
      navigate("/signin-email", { replace: true });
      resetAuthFlow();
      toast.success("Password reset successfully. Please sign in.");
    } catch (error: unknown) {
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      setGeneralError(
        message || "Unable to reset your password. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthFormLayout
      title="Reset your password"
      subtitle="Create a new secure password to log back into your wallet dashboard."
      linkTo=""
      buttonLabel="Reset Password"
      isLoading={isLoading}
      onSubmit={handleSubmit}
    >
      <GeneralError message={generalError} />

      {/* New password */}
      <AuthInput
        icon="solar:lock-password-linear"
        type="password"
        name="newPassword"
        label="New Password"
        onBlur={handleBlur}
        error={errors.newPassword}
        placeholder="Create a new password"
        value={formData.newPassword}
        onChange={handleChange}
        isPassword
      />
      {/* Confirm password */}
      <AuthInput
        icon="solar:lock-password-linear"
        type="password"
        name="confirmPassword"
        label="Confirm Password"
        onBlur={handleBlur}
        error={errors.confirmPassword}
        placeholder="Confirm your password"
        value={formData.confirmPassword}
        onChange={handleChange}
        isPassword
      />
    </AuthFormLayout>
  );
}

export default memo(ResetPassword);
