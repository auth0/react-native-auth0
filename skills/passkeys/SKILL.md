---
name: passkeys
description: Use when adding passkey sign-up/sign-in or passkey enrollment to a React Native app built with react-native-auth0 — signup, login, adding a passkey to a signed-in account, and the react-native-web build.
metadata:
  library_version: 6.2.1
---

# react-native-auth0 — Passkeys

**Minimum version:** 5.7.0 (iOS/Android, including enrollment); 5.11.0 for react-native-web. Requires iOS 16.6+ or Android API 28+.

The SDK issues the challenge and exchanges the credential, but does not run the WebAuthn ceremony. Add a passkey library (for example `react-native-passkey`) to `package.json` for native; on web use `navigator.credentials`.

## Flows

```tsx
import { useAuth0 } from 'react-native-auth0';

const { passkeySignupChallenge, passkeyLoginChallenge, getTokenByPasskey, getApiCredentials, myAccount } = useAuth0();

// Sign-up (login: passkeyLoginChallenge({ realm }))
const challenge = await passkeySignupChallenge({ email, realm: 'Username-Password-Authentication' });
// Run your ceremony with challenge.authParamsPublicKey to get `authResponse`:
//   native: the passkey library's result as a JSON string;  web: the PublicKeyCredential from navigator.credentials.create()
const credentials = await getTokenByPasskey({
  authSession: challenge.authSession,
  authResponse,
  realm: 'Username-Password-Authentication',
  scope: 'openid profile email offline_access',
});

// Enrollment (signed-in user)
const { accessToken } = await getApiCredentials('https://YOUR_CUSTOM_DOMAIN/me/', 'create:me:authentication_methods');
const enrollment = await myAccount.passkeyEnrollmentChallenge({ accessToken });
// Registration ceremony with enrollment.authParamsPublicKey; registrationResponse is the ceremony result
await myAccount.enrollPasskey({
  accessToken,
  authenticationMethodId: enrollment.authenticationMethodId,
  authSession: enrollment.authSession,
  authResponse: JSON.stringify(registrationResponse),
  authParamsPublicKey: enrollment.authParamsPublicKey,
});
```

## Gotchas

- Pass the database connection as `realm`; `connection` exists only on the enrollment challenge.
- `getTokenByPasskey` takes a JSON string (native) or a `PublicKeyCredential` (web). `enrollPasskey` takes a JSON string on every platform, web included.
- `myAccount` is a property of `useAuth0()`; pass the `/me/` access token to each call.
- `getTokenByPasskey` defaults to scope `openid profile email`, which issues no refresh token. Include `offline_access` if the user may enroll later, because `getApiCredentials` needs the refresh token.
- On web, keep react-native-auth0 (5.11.0+) and branch only the ceremony, but set `useMrrt` on `Auth0Provider` (web-only; it also turns on refresh tokens): a passkey login sets no session cookie, so without it `getApiCredentials` can't get the `/me/` token. The `Auth0Options` type doesn't declare it, so in TypeScript pass it as `{...{ useMrrt: true }}`.
- iOS needs the Team ID and App ID in the application's Device Settings, so that Auth0 hosts `apple-app-site-association`, plus the `webcredentials:<custom domain>` Associated Domains entitlement. Android needs the package name and SHA-256 signing-certificate fingerprint in the application's Device Settings, so that Auth0 hosts `assetlinks.json`. If the repo has no iOS project to add the entitlement to, say so, with the Device Settings step, in the README or a code comment.
- With identifier verification on the connection (6.1.0+), a signup challenge has `verificationRequired`: collect the codes before the ceremony, then pass `verification: { email: code }` and `verificationRequired` to `getTokenByPasskey`. A wrong code rejects with `PasskeyError` type `PASSKEY_VERIFICATION_RETRYABLE`: retry with the same `authResponse` and the `authSession`/`verificationRequired` from `error.getVerificationRetryPayload()`.
- `passkeySignupChallenge` fails if the email already exists on the connection; use `passkeyLoginChallenge` for existing users. On web, call either from a click handler (not `useEffect`) over HTTPS or `localhost`.

Tenant passkey setup (custom domain, passkey grant, connection settings, device settings), the shared protocol and the My Account enrollment prerequisites are SDK-independent and not covered here.
