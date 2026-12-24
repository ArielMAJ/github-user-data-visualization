/**
 * The website of a profile is free text, so it can be a link that runs code, such as `javascript:`. Only web pages are
 * accepted, and "example.com" is one too.
 */
export const toWebsite = (text: string | null): URL | null => {
  const trimmed = text?.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(
      /^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`,
    );
    return ["http:", "https:"].includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
};
