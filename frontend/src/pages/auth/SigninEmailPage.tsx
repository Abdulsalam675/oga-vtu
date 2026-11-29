import { memo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthFormLayout from "../../components/layout/AuthFormLayout";
import AuthInput from "../../components/inputs/AuthInput";
import { signinEmailSchema } from "../../schemas/authSchemas";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/axios";
import { setAccessToken } from "../../stores/authToken";
import GeneralError from "../../components/feedback/GeneralError";

function SignInEmail() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });
  const [generalError, setGeneralError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setGeneralError("");
  }

  function handleBlur(e: React.FocusEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    if (value.length === 0) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
      return;
    }

    const fieldSchema =
      signinEmailSchema.shape[name as keyof typeof signinEmailSchema.shape];
    const result = fieldSchema.safeParse(value);

    if (!result.success) {
      setErrors((prev) => ({
        ...prev,
        [name]: result.error.issues[0]?.message || "Invalid input",
      }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setGeneralError("");

    const result = signinEmailSchema.safeParse(formData);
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
      const response = await api.post("/auth/login", {
        email: formData.email,
        password: formData.password,
      });

      const { accessToken, user } = response.data.data;

      setAccessToken(accessToken);
      queryClient.setQueryData(["currentUser"], user);

      navigate("/dashboard", {
        replace: true,
      });
    } catch (err) {
      const axiosError = err as { response?: { data?: { message?: string } } };
      const message = axiosError.response?.data?.message || "Failed to login.";
      setGeneralError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthFormLayout
      title="Sign in with Email"
      subtitle="Enter your email and password to log in and manage your secure wallet."
      linkLabel="Don't have an account?"
      linkTo="/signup"
      linkName="Sign up"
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
        name="email"
        error={errors.email}
        onBlur={handleBlur}
        placeholder="Enter your email address"
        value={formData.email}
        onChange={handleChange}
      />
      {/* Password */}
      <AuthInput
        label="Password"
        icon="solar:lock-password-linear"
        placeholder="Enter your password"
        type="password"
        name="password"
        error={errors.password}
        isPassword
        onBlur={handleBlur}
        value={formData.password}
        onChange={handleChange}
      />

      <p className="text-right">
        <span
          onClick={() =>
            navigate("/forgot-password", {
              state: { email: formData.email },
            })
          }
          className="text-sm hover:underline underline-offset-3 text-primary"
        >
          Forgot password?
        </span>
      </p>
    </AuthFormLayout>
  );
}

export default memo(SignInEmail);
