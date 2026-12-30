import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "dark" | "outline";
};

export default function Button({ variant = "outline", className = "", ...props }: Props) {
  return <button type="button" className={`btn btn-${variant} ${className}`} {...props} />;
}
