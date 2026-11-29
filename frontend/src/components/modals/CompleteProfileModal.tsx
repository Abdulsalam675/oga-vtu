import { memo, useRef, useState } from "react";
import Modal from "../layout/Modal";
import { fullNameSchema, phoneNumberSchema } from "../../schemas/authSchemas";
import { capitalizeWords } from "../../utilities/capitalizeWords";
import AuthInput from "../inputs/AuthInput";
import Button from "../buttons/Button";
import toast from "react-hot-toast";
import type { AxiosError } from "axios";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/axios";
import type { PublicUser } from "../../hooks/useCurrentUser";
import GeneralError from "../feedback/GeneralError";

interface CompleteProfileModalProps {
  open: boolean;
  onClose?: () => void;
  onComplete?: (data: { fullName: string; phone: string }) => void;
}

interface FormData {
  fullName: string;
  phone: string;
}

interface FormErrors {
  fullName: string;
  phone: string;
}

type PhoneAvailabilityState = {
  status: "idle" | "checking" | "available" | "unavailable" | "error";
  phone: string;
  message: string;
};

function normalizePhoneInput(phone: string) {
  return phone.replace(/[\s()-]/g, "");
}

function CompleteProfileModal({
  open,
  onClose,
  onComplete,
}: CompleteProfileModalProps) {
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    phone: "",
  });

  const [errors, setErrors] = useState<FormErrors>({
    fullName: "",
    phone: "",
  });

  const [phoneAvailability, setPhoneAvailability] =
    useState<PhoneAvailabilityState>({
      status: "idle",
      phone: "",
      message: "",
    });
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const phoneCheckRequestId = useRef(0);
  const phoneCheckPromise = useRef<{
    phone: string;
    promise: Promise<boolean>;
  } | null>(null);
  const queryClient = useQueryClient();

  function invalidatePhoneCheck() {
    phoneCheckRequestId.current += 1;
    phoneCheckPromise.current = null;
    setPhoneAvailability({ status: "idle", phone: "", message: "" });
  }

  function checkPhoneAvailability(phone: string): Promise<boolean> {
    const normalizedPhone = normalizePhoneInput(phone.trim());
    if (phoneCheckPromise.current?.phone === normalizedPhone) {
      return phoneCheckPromise.current.promise;
    }

    const requestId = ++phoneCheckRequestId.current;
    setPhoneAvailability({
      status: "checking",
      phone: normalizedPhone,
      message: "Checking phone number…",
    });

    const promise = (async () => {
      try {
        const response = await api.post<{
          data?: { available?: boolean };
        }>("/auth/check-phone", { phoneNumber: normalizedPhone });
        const available = response.data.data?.available;

        if (requestId !== phoneCheckRequestId.current) return false;
        if (typeof available !== "boolean") {
          throw new Error("Phone availability response was invalid");
        }

        if (available) {
          setPhoneAvailability({
            status: "available",
            phone: normalizedPhone,
            message: "This phone number is available.",
          });
          setErrors((previous) => ({ ...previous, phone: "" }));
          return true;
        }

        const message = "This phone number is already linked to an account.";
        setPhoneAvailability({
          status: "unavailable",
          phone: normalizedPhone,
          message: "",
        });
        setErrors((previous) => ({ ...previous, phone: message }));
        return false;
      } catch (error) {
        if (requestId !== phoneCheckRequestId.current) return false;

        const axiosError = error as AxiosError<{
          message?: string;
          errors?: string[];
        }>;
        const message =
          axiosError.response?.status === 400
            ? axiosError.response.data?.errors?.[0] ||
              axiosError.response.data?.message ||
              "Please enter a valid Nigerian phone number."
            : axiosError.response?.status === 429
              ? axiosError.response.data?.message ||
                "Too many checks. Please wait a moment and try again."
              : "We couldn't check this number right now. Please try again.";

        setPhoneAvailability({
          status: "error",
          phone: normalizedPhone,
          message: "",
        });
        setErrors((previous) => ({ ...previous, phone: message }));
        phoneCheckPromise.current = null;
        return false;
      }
    })();

    phoneCheckPromise.current = { phone: normalizedPhone, promise };
    return promise;
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    setSubmitError("");
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
    if (name === "phone") invalidatePhoneCheck();
  }

  async function handleBlur(e: React.FocusEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    if (!value.trim()) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));

      if (name === "phone") invalidatePhoneCheck();
      return;
    }

    if (name === "fullName") {
      const result = fullNameSchema.safeParse({
        fullName: value,
      });

      if (!result.success) {
        setErrors((prev) => ({
          ...prev,
          fullName:
            result.error.issues[0]?.message ?? "Please enter a valid name",
        }));
      }
    }

    if (name === "phone") {
      const result = phoneNumberSchema.safeParse({
        phone: value,
      });

      if (!result.success) {
        invalidatePhoneCheck();
        setErrors((prev) => ({
          ...prev,
          phone:
            result.error.issues[0]?.message ??
            "Please enter a valid phone number",
        }));
        return;
      }

      setErrors((prev) => ({ ...prev, phone: "" }));
      const nextTarget = e.relatedTarget;
      if (
        nextTarget instanceof HTMLElement &&
        nextTarget.closest('button[type="submit"]')
      ) {
        return;
      }

      await checkPhoneAvailability(result.data.phone);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (isLoading) return;

    setSubmitError("");
    setErrors({
      fullName: "",
      phone: "",
    });

    const fullNameResult = fullNameSchema.safeParse({
      fullName: formData.fullName.trim(),
    });

    const phoneResult = phoneNumberSchema.safeParse({
      phone: formData.phone.trim(),
    });

    if (!fullNameResult.success || !phoneResult.success) {
      setErrors({
        fullName: fullNameResult.error?.issues[0]?.message ?? "",
        phone: phoneResult.error?.issues[0]?.message ?? "",
      });

      return;
    }

    setIsLoading(true);
    invalidatePhoneCheck();

    const fullName = capitalizeWords(formData.fullName.trim());
    const phone = normalizePhoneInput(phoneResult.data.phone);

    try {
      const { data: response } = await api.post<{
        data: { user: PublicUser };
      }>("/user/complete-profile", {
        fullName,
        phoneNumber: phone,
      });

      queryClient.setQueryData(["currentUser"], response.data.user);
      onComplete?.({ fullName, phone });

      toast.success("Profile completed successfully");
      setFormData({ fullName: "", phone: "" });
      setErrors({ fullName: "", phone: "" });
      invalidatePhoneCheck();
      onClose?.();
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      const message =
        axiosError.response?.data?.message ||
        "Unable to complete your profile. Please try again.";
      setSubmitError(message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleClose() {
    if (isLoading) return;

    setFormData({
      fullName: "",
      phone: "",
    });

    setErrors({
      fullName: "",
      phone: "",
    });
    invalidatePhoneCheck();
    setSubmitError("");

    onClose?.();
  }

  return (
    <Modal open={open} onClose={handleClose}>
      <div className="mb-5">
        <h2 className="text-xl font-extrabold tracking-tight text-gray-dark">
          Complete your profile
        </h2>

        <p className="mt-1.5 text-sm leading-relaxed text-gray-light">
          Add your name and phone number to continue.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 mb-5" noValidate>
        <GeneralError message={submitError} />

        {/* Full name */}
        <AuthInput
          label="Full name"
          icon="solar:user-linear"
          name="fullName"
          type="text"
          placeholder="Abdulsalam Umoru"
          value={formData.fullName}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.fullName}
        />

        {/* Phone number */}
        <AuthInput
          label="Phone number"
          icon="solar:phone-linear"
          name="phone"
          type="tel"
          placeholder="0801 234 5678"
          value={formData.phone}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.phone}
          isAvailable={phoneAvailability.status === "available"}
          isChecking={phoneAvailability.status === "checking"}
          statusMessage={phoneAvailability.message}
        />

        <div className="pt-2">
          <Button
            label="Continue"
            htmlType="submit"
            loading={isLoading}
            disabled={
              !formData.fullName.trim() || !formData.phone.trim() || isLoading
            }
          />
        </div>
      </form>
    </Modal>
  );
}

export default memo(CompleteProfileModal);
