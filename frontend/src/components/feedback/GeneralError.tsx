import { Icon } from "@iconify/react";

interface GeneralErrorProps {
  message: string;
}

export default function GeneralError({ message }: GeneralErrorProps) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="mb-4 flex items-center gap-3 rounded-xl bg-error/10 p-3.5"
    >
      <Icon icon="solar:danger-bold" className="h-5 w-5 shrink-0 text-error" />
      <p className="text-sm font-medium text-error">{message}</p>
    </div>
  );
}
