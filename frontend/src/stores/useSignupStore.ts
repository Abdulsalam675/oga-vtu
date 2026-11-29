import { create } from "zustand";

interface AuthFlowState {
  email: string;
  password: string;
  action: "signup" | "password_reset" | null;
  otpRequestUuid: string | null;
  verifiedEmailUuid: string | null;

  // Step 1 - Step 2 (Signup or Forgot Password)
  setOtpStepData: (
    email: string,
    otpRequestUuid: string,
    password?: string,
    action?: "signup" | "password_reset",
  ) => void;

  // Resend OTP on Step 2
  setOtpRequestUuid: (otpRequestUuid: string) => void;

  // Step 2 - Step 3
  setVerifiedEmailUuid: (verifiedEmailUuid: string) => void;

  // Wipe credentials immediately when flow finishes
  resetAuthFlow: () => void;
}

export const useSignupStore = create<AuthFlowState>((set) => ({
  email: "",
  password: "",
  action: null,
  otpRequestUuid: null,
  verifiedEmailUuid: null,

  setOtpStepData: (email, otpRequestUuid, password = "", action) =>
    set({
      email,
      password,
      action: action ?? (password ? "signup" : "password_reset"),
      otpRequestUuid,
    }),

  setOtpRequestUuid: (otpRequestUuid) => set({ otpRequestUuid }),

  setVerifiedEmailUuid: (verifiedEmailUuid) => set({ verifiedEmailUuid }),

  resetAuthFlow: () =>
    set({
      email: "",
      password: "",
      action: null,
      otpRequestUuid: null,
      verifiedEmailUuid: null,
    }),
}));
