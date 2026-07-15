import axios from 'axios';

// ----------------------------------------------------------------------

const APA_BASE =
  process.env.REACT_APP_APAEASY_API || 'https://api-health.apaeasy.com';

const APA_LOGIN_PATH = '/login';

/** In-flight login so concurrent callers share one request. */
let loginPromise = null;

/**
 * Returns `apa_token` from sessionStorage, or logs in via APA Easy and stores the token.
 *
 * @returns {Promise<string>}
 */
export async function ensureApaEasyToken() {
  const existing = sessionStorage.getItem('apa_token');
  if (existing) {
    return existing;
  }

  if (!loginPromise) {
    const base = APA_BASE.replace(/\/$/, '');
    const loginUrl = `${base}${APA_LOGIN_PATH}`;

    loginPromise = axios
      .post(loginUrl, {
        username: process.env.REACT_APP_APAEASY_USERNAME || 'APA',
        password: process.env.REACT_APP_APAEASY_PASSWORD || '123456',
      })
      .then((res) => {
        const token = res.data?.token;
        if (!token) {
          throw new Error('No token received from APA Easy login');
        }
        sessionStorage.setItem('apa_token', token);
        return token;
      })
      .finally(() => {
        loginPromise = null;
      });
  }

  return loginPromise;
}

/**
 * Fetches policy coverage lines from APA Easy API.
 * Obtains a bearer token automatically when missing (same login as patient registration).
 *
 * @param {string} policyId
 * @returns {Promise<Array<Record<string, unknown>>>}
 */
export async function fetchPolicyCoverage(policyId) {
  if (!policyId) {
    return [];
  }

  const token = await ensureApaEasyToken();
  const url = `${APA_BASE.replace(/\/$/, '')}/health/coverage`;
  const res = await axios.post(
    url,
    { policy_id: policyId },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = res.data;
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object') return [data];
  return [];
}
