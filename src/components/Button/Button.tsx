import type { ButtonHTMLAttributes } from "react";
import { Icon, type IconName } from "@/components/Icon/Icon";
import { Spinner } from "@/components/Spinner/Spinner";
import styles from "./Button.module.scss";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "dangerGhost";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "md" | "sm";
  /** chapdagi ikonka */
  icon?: IconName;
  /** true bo'lsa spinner chiqadi va tugma bosilmaydi */
  loading?: boolean;
  /** faqat ikonka (matnsiz) — aria-label yoki title bering */
  iconOnly?: boolean;
  block?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  loading,
  iconOnly,
  block,
  className,
  disabled,
  children,
  ...rest
}: Props) {
  const cls = [
    styles.btn,
    styles[variant],
    styles[size],
    iconOnly && styles.iconOnly,
    block && styles.block,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const iconSize = size === "sm" ? 15 : 17;

  return (
    <button
      type="button"
      className={cls}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <Spinner size={iconSize - 2} />
      ) : (
        icon && <Icon name={icon} size={iconSize} />
      )}
      {!iconOnly && children}
    </button>
  );
}
