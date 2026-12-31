import type { ComponentPropsWithRef } from "react";
import styles from "./button.module.css";

type Appearance = {
  variant?: "primary" | "secondary";
  className?: string;
};

type NativeButtonProps = ComponentPropsWithRef<"button"> & Appearance & { href?: never };
type LinkButtonProps = ComponentPropsWithRef<"a"> & Appearance & { href: string; disabled?: never };
export type ButtonProps = NativeButtonProps | LinkButtonProps;

function buttonClasses(variant: NonNullable<Appearance["variant"]>, className?: string) {
  return [styles.button, styles[variant], className].filter(Boolean).join(" ");
}

/** Une navigation reste un lien ; une action reste un bouton natif. */
export function Button(props: ButtonProps) {
  if (props.href !== undefined) {
    const { variant = "primary", className, ...linkProps } = props;
    return <a className={buttonClasses(variant, className)} {...linkProps} />;
  }

  const { variant = "primary", className, type = "button", ...buttonProps } = props;
  return <button className={buttonClasses(variant, className)} type={type} {...buttonProps} />;
}
