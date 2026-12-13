import { emailColors } from "@/lib/tokens";
export const green = emailColors.primary;
export const red = emailColors.destructive;
// Near-black, not #000. Dark-mode mail turns pure black light, which
// disappears on the white card. Inline colors still override this.
export const ink = emailColors.foreground;
export const emailCss = `
  :root { color-scheme: light only; supported-color-schemes: light; }
  body h1, body p, body td, body div { color: ${ink}; }
`;

export const main = {
  backgroundColor: emailColors.background,
  color: ink,
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
  padding: "16px 8px",
};

export const card = {
  backgroundColor: emailColors.card,
  border: `1px solid ${emailColors.border}`,
  borderRadius: "16px",
  margin: "0 auto",
  maxWidth: "560px",
  padding: "24px 20px 28px",
};

export const brand = {
  color: emailColors.accentForeground,
  fontSize: "12px",
  fontWeight: "700",
  letterSpacing: "0.2em",
  margin: "0",
};

export const title = { fontSize: "24px", margin: "24px 0 4px" };

export const subtitle = {
  color: emailColors.mutedForeground,
  fontSize: "14px",
  margin: "0 0 20px",
};

export const calloutLine = {
  fontSize: "16px",
  lineHeight: "1.6",
  margin: "6px 0",
};

export const rowLine = { borderBottom: `1px solid ${emailColors.border}` };

export const label = {
  color: emailColors.mutedForeground,
  fontSize: "13px",
  padding: "12px 12px 12px 0",
  verticalAlign: "top" as const,
  width: "112px",
};

export const cell = { fontSize: "15px", padding: "12px 0" };

export const total = { color: emailColors.accentForeground, fontWeight: "700" };

export const link = { color: green, fontWeight: "600", textDecoration: "none" };

export const button = {
  border: `1px solid ${emailColors.border}`,
  borderRadius: "8px",
  color: emailColors.accentForeground,
  fontSize: "14px",
  fontWeight: "600",
  marginRight: "8px",
  padding: "12px 22px",
  textDecoration: "none",
};

export const primaryButton = (accent = green) => ({
  ...button,
  backgroundColor: accent,
  borderColor: accent,
  color: emailColors.primaryForeground,
});

export const block = {
  boxSizing: "border-box" as const,
  display: "block",
  marginRight: "0",
  textAlign: "center" as const,
  width: "100%",
};

export const blockButton = { ...button, ...block };

export const blockPrimaryButton = (accent = green) => ({
  ...primaryButton(accent),
  ...block,
});

export const fullWidth = {
  boxSizing: "border-box" as const,
  display: "block",
  margin: "16px 0 0",
  textAlign: "center" as const,
  width: "100%",
};

export const tip = {
  backgroundColor: emailColors.tint,
  borderRadius: "8px",
  margin: "0 0 4px",
  padding: "12px 16px",
};

export const tipWarn = {
  ...tip,
  backgroundColor: emailColors.destructiveTint,
  margin: "0 0 20px",
};

export const tipText = { fontSize: "13px", lineHeight: "1.5", margin: "0" };

export const note = {
  color: emailColors.mutedForeground,
  fontSize: "12px",
  margin: "8px 0 0",
};

export const body = { fontSize: "15px", lineHeight: "1.6", margin: "0 0 14px" };

export const safetyNotice = {
  ...note,
  fontSize: "11px",
  lineHeight: "1.5",
  margin: "24px 0 0",
};

export const signoff = {
  color: emailColors.mutedForeground,
  fontSize: "13px",
  lineHeight: "1.6",
  margin: "24px 0 0",
};
