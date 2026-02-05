import { Icon, type IconProps } from "./Icon";

export const CheckIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M5 13l4 4L19 7"
    />
  </Icon>
);
