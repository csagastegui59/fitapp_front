import OAuth from 'oauth-1.0a';
import crypto from 'crypto';

export interface OAuthConfig {
  consumerKey: string;
  consumerSecret: string;
}

export interface RequestData {
  url: string;
  method: string;
  data?: Record<string, string>;
}

/**
 * Creates an OAuth 1.0a client for FatSecret API
 */
export function createOAuthClient(config: OAuthConfig) {
  return new OAuth({
    consumer: {
      key: config.consumerKey,
      secret: config.consumerSecret,
    },
    signature_method: 'HMAC-SHA1',
    hash_function(base_string, key) {
      return crypto
        .createHmac('sha1', key)
        .update(base_string)
        .digest('base64');
    },
  });
}

/**
 * Signs a request using OAuth 1.0a and returns the Authorization header
 */
export function getOAuthHeader(
  oauth: OAuth,
  requestData: RequestData
): string {
  const authHeader = oauth.toHeader(
    oauth.authorize(requestData, {})
  );
  return authHeader.Authorization;
}

/**
 * Builds the complete FatSecret API URL with signed parameters
 */
export function buildSignedUrl(
  oauth: OAuth,
  baseUrl: string,
  params: Record<string, string>
): string {
  const requestData: RequestData = {
    url: baseUrl,
    method: 'GET',
    data: params,
  };

  // Get OAuth parameters
  const oauthData = oauth.authorize(requestData, {});
  
  // Combine all parameters
  const allParams = { ...params, ...oauthData };
  
  // Build query string
  const queryString = Object.keys(allParams)
    .sort()
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(allParams[key])}`)
    .join('&');

  return `${baseUrl}?${queryString}`;
}
