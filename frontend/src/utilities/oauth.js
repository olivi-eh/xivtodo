// The OAuth state ties the authorization code Discord returns to /auth to a sign-in started from this browser, so a
// code from someone else's sign-in can't be slipped in (login CSRF). It's kept in localStorage rather than
// sessionStorage, which a sign-in opened in a new tab would not share.
const stateKey = "oauthState";
const stateTTL = 10 * 60 * 1000; // 10 minutes

const randomState = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
};

// discordAuthURL starts a sign-in: it stores a new state, replacing any earlier one, and returns the URL to send to
const discordAuthURL = () => {
  const state = randomState();
  localStorage.setItem(stateKey, JSON.stringify({ value: state, expires: Date.now() + stateTTL }));

  const params = new URLSearchParams({
    response_type: "code",
    client_id: import.meta.env.VITE_DISCORD_CLIENT_ID,
    scope: "identify",
    redirect_uri: import.meta.env.VITE_DISCORD_REDIRECT_URI,
    prompt: "consent",
    state: state,
  });
  return "https://discord.com/api/oauth2/authorize?" + params.toString();
};

// consumeState reports whether state is the one stored by the sign-in started here, and clears it: each is single use
const consumeState = (state) => {
  const stored = localStorage.getItem(stateKey);
  localStorage.removeItem(stateKey);
  if (stored === null || typeof state !== "string" || state === "") {
    return false;
  }

  try {
    const { value, expires } = JSON.parse(stored);
    return value === state && Date.now() < expires;
  } catch {
    return false;
  }
};

export { discordAuthURL, consumeState };
