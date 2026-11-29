import React, { memo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthFormLayout from "../../components/layout/AuthFormLayout";
import AuthInput from "../../components/inputs/AuthInput";
import { forgotPasswordSchema } from "../../schemas/authSchemas";
import { api } from "../../api/axios";
import { useSignupStore } from "../../stores/useSignupStore";
import GeneralError from "../../components/feedback/GeneralError";

interface LocationState {
  email?: string;
}

function ForgotPassword() {
  const location = useLocation();
  const state = (location.state || {}) as LocationState;
  const [email, setEmail] = useState(state.email || "");
  const [error, setError] = useState("");
  const [generalError, setGeneralError] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const setOtpStepData = useSignupStore((s) => s.setOtpStepData);

  const navigate = useNavigate();

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setEmail(e.target.value);
    setError("");
  }

  function handleBlur(e: React.FocusEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    const fieldSchema =
      forgotPasswordSchema.shape[
        name as keyof typeof forgotPasswordSchema.shape
      ];
    const result = fieldSchema.safeParse(value);

    if (!result.success) {
      setError(result.error.issues[0]?.message || "Invalid input");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const result = forgotPasswordSchema.safeParse({ email });
    if (!result.success) {
      setError(result.error.issues[0]?.message || "Invalid email address");
      return;
    }

    setIsLoading(true);
    setGeneralError("");

    try {
      const response = await api.post("/auth/request-otp", {
        email: email,
        action: "password_reset",
      });

      const { otp_request_uuid } = response.data.data;
      setOtpStepData(email, otp_request_uuid, undefined, "password_reset");

      navigate("/forgot-password/verify-email");
    } catch (err) {
      const axiosError = err as { response?: { data?: { message?: string } } };
      const message =
        axiosError.response?.data?.message || "Failed to send reset code.";
      setGeneralError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthFormLayout
      title="Forgot Password?"
      subtitle="Enter your email to receive a secure OTP code to reset your password."
      linkLabel="Remember your password?"
      linkTo="/signin"
      linkName="Sign In"
      buttonLabel="Continue"
      isLoading={isLoading}
      onSubmit={handleSubmit}
    >
      <GeneralError message={generalError} />
      {/* Email */}
      <AuthInput
        label="Email address"
        icon="solar:letter-linear"
        type="email"
        placeholder="Enter your email address"
        value={email}
        name="email"
        error={error}
        onBlur={handleBlur}
        onChange={handleChange}
      />
    </AuthFormLayout>
  );
}

export default memo(ForgotPassword);
