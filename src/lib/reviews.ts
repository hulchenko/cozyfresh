export function getReviewSourceLabel(source?: "google" | "instagram"): string {
  const isInstagram = source === "instagram";
  return isInstagram ? "Instagram" : "Google review";
}

export function getInitials(authorName: string): string {
  return authorName
    .split(" ")
    .map((n) => n[0])
    .filter((char) => char && char !== ".")
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
