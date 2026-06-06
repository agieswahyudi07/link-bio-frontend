export function useValidation() {
  const isValidUrl = (url) => {
    if (!url) return false;
    try {
      const parsed = new URL(url);
      return ['http:', 'https:'].includes(parsed.protocol);
    } catch (_) {
      return false;
    }
  };

  const isValidUsername = (username) => {
    if (!username) return false;
    return /^[a-z0-9_-]{3,30}$/.test(username);
  };

  const sanitizeInput = (val) => {
    if (!val) return '';
    return val.replace(/<[^>]*>?/gm, ''); // strip HTML tags
  };

  return {
    isValidUrl,
    isValidUsername,
    sanitizeInput,
  };
}
