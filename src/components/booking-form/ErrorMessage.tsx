import { AlertCircle } from "lucide-react";
import { Text } from "@/components/ui/text";

interface ErrorMessageProps {
  message?: string;
}

export function ErrorMessage({ message }: ErrorMessageProps) {
  if (!message) return null;

  return (
    <Text
      role="small"
      as="div"
      className="flex items-center gap-2 text-destructive mt-1"
    >
      <AlertCircle className="w-4 h-4 shrink-0" />
      <span>{message}</span>
    </Text>
  );
}
