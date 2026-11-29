import { Icon } from "@iconify/react";
import React, { memo, useState } from "react";

interface AuthInputProps {
  label: string;
  icon?: string;
  name: string;
  type: "email" | "password" | "text" | "tel";
  placeholder?: string;
  readOnly?: boolean;
  backgroundColor?: string;
  value: string;
  maxLength?: number;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isPassword?: boolean;
  error?: string;
  isAvailable?: boolean | null;
  isChecking?: boolean;
  statusMessage?: string;
}

function AuthInput({
  label,
  icon = "",
  type,
  name,
  placeholder,
  readOnly = false,
  value,
  maxLength,
  inputMode,
  onChange,
  onBlur,
  isPassword = false,
  error,
  isAvailable = null,
  isChecking = false,
  statusMessage = "",
  backgroundColor = "bg-gray-extra-light",
}: AuthInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  const inputType = isPassword ? (showPassword ? "text" : "password") : type;
  const inputId = `auth-input-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  // Conditional style management for borders and backgrounds on the wrapper div
  let borderClass = "border-transparent focus-within:border-primary";
  let bgClass = backgroundColor;

  if (error) {
    borderClass = "border-error";
  } else if (isAvailable === true) {
    borderClass = "border-green-500 focus-within:border-green-600";
    bgClass = "bg-green-50/30";
  } else if (isChecking) {
    borderClass = "border-primary focus-within:border-primary";
  } else if (readOnly) {
    borderClass = "border-transparent";
  }

  const message = error || statusMessage;
  const messageId = `${inputId}-message`;

  return (
    <div className="w-full">
      {/* Input Label */}
      <label
        htmlFor={inputId}
        className={`mb-1 block text-sm font-medium pl-3 ${
          error
            ? "text-error"
            : isAvailable === true
              ? "text-green-600"
              : isChecking
                ? "text-primary"
              : "text-gray-semi-dark"
        }`}
      >
        {label}
      </label>

      {/* Input Wrapper Container (Handles Borders, Focus states, and Background changes) */}
      <div
        className={`flex items-center border transition-all px-4 py-1 gap-1 rounded-full ${borderClass} ${bgClass}`}
        aria-busy={isChecking}
      >
        {icon && (
          <Icon
            icon={icon}
            width={22}
            height={22}
            className={`shrink-0 ${isAvailable === true ? "text-green-500" : "text-gray-normal"}`}
            aria-hidden="true"
          />
        )}

        <input
          id={inputId}
          type={inputType}
          placeholder={placeholder}
          value={value}
          name={name}
          readOnly={readOnly}
          maxLength={maxLength}
          inputMode={inputMode}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? messageId : undefined}
          onBlur={onBlur}
          onChange={onChange}
          className={`bg-transparent w-full focus:outline-none text-sm font-medium py-2.5 px-2 placeholder-gray-light ${
            readOnly ? "text-gray-normal" : "text-gray-semi-dark"
          }`}
        />

        {isChecking && (
          <span
            className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-primary/30 border-t-primary"
            role="status"
            aria-label="Checking availability"
          />
        )}

        {!isChecking && isAvailable === true && (
          <Icon
            icon="solar:check-circle-bold"
            width={20}
            height={20}
            className="shrink-0 text-green-500"
            aria-label="Available"
          />
        )}

        {/* Toggle Password Visibility Button */}
        {isPassword && !readOnly && (
          <button
            type="button"
            className="text-gray-light hover:opacity-80 focus:outline-none shrink-0"
            aria-label="Toggle password visibility"
            onClick={() => setShowPassword(!showPassword)}
          >
            <Icon
              icon={showPassword ? "mdi:eye-off-outline" : "solar:eye-outline"}
              width={22}
              height={22}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      {(error || statusMessage) && (
        <p
          id={messageId}
          role={error ? "alert" : "status"}
          aria-live={error ? undefined : "polite"}
          className={`mt-1 text-xs font-medium pl-3 animate-fade-in ${
            error
              ? "text-error"
              : isAvailable
                ? "text-green-600"
                : "text-gray-light"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}

export default memo(AuthInput);
