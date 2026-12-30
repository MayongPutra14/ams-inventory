/**
 * Join class names from strings, arrays, and boolean objects.
 * Lightweight stand-in for clsx + tailwind-merge (neither is installed);
 * later conflicting utilities simply both apply, so order classes carefully.
 */
export function cn(...inputs) {
  const classes = [];

  for (const input of inputs) {
    if (!input) continue;
    if (typeof input === "string" || typeof input === "number") {
      classes.push(String(input));
    } else if (Array.isArray(input)) {
      const nested = cn(...input);
      if (nested) classes.push(nested);
    } else if (typeof input === "object") {
      for (const [key, value] of Object.entries(input)) {
        if (value) classes.push(key);
      }
    }
  }

  return classes.join(" ");
}

export default cn;
