import type { ButtonHTMLAttributes, ReactNode } from "react";

type AppButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: "primary" | "secondary";
};

export default function AppButton({
  children,
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: AppButtonProps) {
  const classes = ["app-button", `app-button-${variant}`, className.trim()]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}