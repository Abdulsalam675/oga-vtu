import React, { memo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthFormLayout from "../../components/layout/AuthFormLayout";
import AuthInput from "../../components/inputs/AuthInput";
import { signupEmailSchema } from "../../schemas/authSchemas";
import { api } from "../../api/axios";
import { useSignupStore } from "../../stores/useSignupStore";
import GeneralError from "../../components/feedback/GeneralError";
import type { AxiosError } from "axios";

type AvailabilityState = {
  status: "idle" | "checking" | "available" | "unavailable" | "error";
  email: string;
  message: string;
};

function SignUpEmail() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [generalError, setGeneralError] = useState("");
  const [emailAvailability, setEmailAvailability] = useState<AvailabilityState>(
    { status: "idle", email: "", message: "" },
  );
  const [isLoading, setIsLoading] = useState(false);
  const emailCheckRequestId = useRef(0);
  const emailCheckPromise = useRef<{
    email: string;
    promise: Promise<boolean>;
  } | null>(null);
  const navigate = useNavigate();
  const setOtpStepData = useSignupStore((s) => s.setOtpStepData);

  function invalidateEmailCheck() {
    emailCheckRequestId.current += 1;
    emailCheckPromise.current = null;
    setEmailAvailability({ status: "idle", email: "", message: "" });
  }

  function checkEmailAvailability(email: string): Promise<boolean> {
    const normalizedEmail = email.trim().toLowerCase();
    if (emailCheckPromise.current?.email === normalizedEmail) {
      return emailCheckPromise.current.promise;
    }

    const requestId = ++emailCheckRequestId.current;
    setEmailAvailability({
      status: "checking",
      email: normalizedEmail,
      message: "Checking email availability…",
    });

    const promise = (async () => {
      try {
        const response = await api.post<{
          data?: { available?: boolean };
        }>("/auth/check-email", { email: normalizedEmail });
        const available = response.data.data?.available;

        if (requestId !== emailCheckRequestId.current) return false;
        if (typeof available !== "boolean") {
          throw new Error("Email availability response was invalid");
        }

        if (available) {
          setEmailAvailability({
            status: "available",
            email: normalizedEmail,
            message: "This email address is available.",
          });
          setErrors((previous) => ({ ...previous, email: "" }));
          return true;
        }

        const message = "This email address is already registered.";
        setEmailAvailability({
          status: "unavailable",
          email: normalizedEmail,
          message: "",
        });
        setErrors((previous) => ({ ...previous, email: message }));
        return false;
      } catch (error) {
        if (requestId !== emailCheckRequestId.current) return false;

        const axiosError = error as AxiosError<{ message?: string }>;
        const message =
          axiosError.response?.status === 429
            ? axiosError.response.data?.message ||
              "Too many checks. Please wait a moment and try again."
            : "We couldn't check this email right now. Please try again.";

        setEmailAvailability({
          status: "error",
          email: normalizedEmail,
          message: "",
        });
        setErrors((previous) => ({ ...previous, email: message }));
        emailCheckPromise.current = null;
        return false;
      }
    })();

    emailCheckPromise.current = { email: normalizedEmail, promise };
    return promise;
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setGeneralError("");
    if (name === "email") invalidateEmailCheck();
  }

  async function handleBlur(e: React.FocusEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    if (value.length === 0) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
      if (name === "email") invalidateEmailCheck();
      return;
    }

    if (name === "email") {
      const result = signupEmailSchema.shape.email.safeParse(value);
      if (!result.success) {
        invalidateEmailCheck();
        setErrors((prev) => ({
          ...prev,
          email: result.error.issues[0]?.message || "Invalid email address",
        }));
        return;
      }

      setErrors((prev) => ({ ...prev, email: "" }));
      await checkEmailAvailability(result.data);
      return;
    }

    const result = signupEmailSchema.shape.password.safeParse(value);
    if (!result.success) {
      setErrors((prev) => ({
        ...prev,
        [name]: result.error.issues[0]?.message || "Invalid input",
      }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const result = signupEmailSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setErrors({
        email: fieldErrors.email?.[0] ?? "",
        password: fieldErrors.password?.[0] ?? "",
      });
      return;
    }

    setIsLoading(true);
    try {
      const isAvailable = await checkEmailAvailability(result.data.email);
      if (!isAvailable) return;

      const response = await api.post("/auth/request-otp", {
        email: result.data.email,
        action: "signup",
      });

      const { otp_request_uuid } = response.data.data;

      setOtpStepData(result.data.email, otp_request_uuid, result.data.password);

      navigate("/verify-email");
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { message?: string } } };
      const message =
        axiosError.response?.data?.message || "Failed to sign up.";
      setGeneralError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthFormLayout
      title="Create your account"
      subtitle="Enter your email and create a password to set up your secure wallet."
      linkLabel="Already have an account?"
      linkTo="/signin"
      linkName="Sign In"
      buttonLabel="Continue"
      isLoading={isLoading}
      onSubmit={handleSubmit}
    >
      <GeneralError message={generalError} />
      <AuthInput
        label="Email address"
        icon="solar:letter-linear"
        type="email"
        name="email"
        placeholder="Enter your email address"
        onBlur={handleBlur}
        value={formData.email}
        onChange={handleChange}
        error={errors.email}
        isAvailable={emailAvailability.status === "available"}
        isChecking={emailAvailability.status === "checking"}
        statusMessage={emailAvailability.message}
      />
      <AuthInput
        label="Password"
        icon="solar:lock-password-linear"
        placeholder="Create a secure password"
        type="password"
        name="password"
        onBlur={handleBlur}
        isPassword
        value={formData.password}
        onChange={handleChange}
        error={errors.password}
      />
    </AuthFormLayout>
  );
}

export default memo(SignUpEmail);
