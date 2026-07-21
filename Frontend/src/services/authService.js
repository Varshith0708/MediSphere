import axios from 'axios';
import { decodeJwt } from '../utils/storage.js';

const keycloakBaseUrl = import.meta.env.VITE_KEYCLOAK_BASE_URL || 'http://localhost:8085';
const realm = import.meta.env.VITE_KEYCLOAK_REALM || 'medisphere';
const clientId = import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'medisphere-frontend';
const clientSecret = import.meta.env.VITE_KEYCLOAK_CLIENT_SECRET;

export async function loginWithPassword(username, password) {
  const body = new URLSearchParams();
  body.set('grant_type', 'password');
  body.set('client_id', clientId);
  body.set('username', username);
  body.set('password', password);
  if (clientSecret) {
    body.set('client_secret', clientSecret);
  }

  const response = await axios.post(
    `${keycloakBaseUrl}/realms/${realm}/protocol/openid-connect/token`,
    body,
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
  );

  const token = response.data.access_token;
  const payload = decodeJwt(token);
  return {
    accessToken: token,
    refreshToken: response.data.refresh_token,
    user: {
      username: payload?.preferred_username || username,
      name: payload?.name || payload?.preferred_username || username,
      email: payload?.email || '',
      roles: payload?.realm_access?.roles || [],
    },
  };
}

export async function refreshAccessToken(refreshToken) {
  const body = new URLSearchParams();
  body.set('grant_type', 'refresh_token');
  body.set('client_id', clientId);
  body.set('refresh_token', refreshToken);
  if (clientSecret) {
    body.set('client_secret', clientSecret);
  }

  const response = await axios.post(
    `${keycloakBaseUrl}/realms/${realm}/protocol/openid-connect/token`,
    body,
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
  );

  return {
    accessToken: response.data.access_token,
    refreshToken: response.data.refresh_token,
  };
}