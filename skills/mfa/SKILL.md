---
name: mfa
description: Use when adding MFA to a React Native app built with react-native-auth0 — detecting mfa_required, enrolling, challenging, and verifying factors through the mfa client.
metadata:
  library_version: 6.2.1
---

# react-native-auth0 — MFA

**Minimum version:** 5.10.0 (the `mfa` sub-client landed in 5.10.0). Early Access: enable the MFA grant type in Dashboard → Applications → Advanced Settings → Grant Types.

API-driven MFA (Flexible Factors Grant) through the `mfa` client on `useAuth0()`.

## Flow

```typescript
import { useAuth0 } from 'react-native-auth0';

const { loginWithPasswordRealm, mfa } = useAuth0();

try {
  await loginWithPasswordRealm({ username: email, password,
    realm: 'Username-Password-Authentication',
    audience: 'https://api.example.com', scope: 'openid profile email' });
} catch (error: any) {
  if (error?.code === 'mfa_required' || error?.json?.error === 'mfa_required') {
    const mfaToken: string = error.json.mfa_token;
    const auths = await mfa.getAuthenticators({ mfaToken });
    const active = auths.find(a => a.active && a.authenticatorType !== 'recovery-code'); // recovery codes: mfa.verify({ mfaToken, recoveryCode })
    if (!active) {
      const enrollment = await mfa.enroll({ mfaToken, factorType: 'otp' }); // barcodeUri, secret
      const credentials = await mfa.verify({ mfaToken, otp: userEnteredCode });
    } else if (active.authenticatorType === 'otp') {
      const credentials = await mfa.verify({ mfaToken, otp: userEnteredCode }); // OTP: no challenge
    } else {
      const challenge = await mfa.challenge({ mfaToken, authenticatorId: active.id });
      const credentials = await mfa.verify({ mfaToken, oobCode: challenge.oobCode!,
        bindingCode: challenge.bindingMethod === 'prompt' ? userEnteredCode : undefined });
      // push: no code; call verify again while it rejects with authorization_pending
    }
  }
}
```

- `mfa.getAuthenticators({ mfaToken, factorsAllowed? })` → entries with `id`, `authenticatorType`, `active`, `oobChannel?`.
- `mfa.challenge({ mfaToken, authenticatorId })` → `{ challengeType, oobCode?, bindingMethod? }`.
- `mfa.enroll({ mfaToken, factorType: 'otp' | 'sms' | 'voice' | 'email' | 'push', ... })`: `'sms'`/`'voice'` require `phoneNumber` (E.164), `'email'` requires `email`, `'otp'`/`'push'` take neither. Branch on `enrollment.type`: `'totp'` `{ barcodeUri, secret, recoveryCodes? }`, `'push'` `{ barcodeUri, oobCode?, recoveryCodes? }` (no `oobCode` on Android), `'oob'` `{ oobCode, bindingMethod?, recoveryCodes? }`. On iOS/Android `'voice'` enrolls an SMS factor (only web enrolls a distinct voice factor); use `'sms'` when SMS is intended.
- `mfa.verify` → `Credentials`: `{ mfaToken, otp }`, `{ mfaToken, oobCode, bindingCode? }`, or `{ mfaToken, recoveryCode }`.

## Gotchas

- **Never use the deprecated hook methods** `authorizeWithOTP`, `authorizeWithOOB`, `authorizeWithRecoveryCode`, `sendMultifactorChallenge` (deprecated in 5.11.1 and removed in 6.0.0; use `mfa.*`), and never call the raw `/mfa/*` endpoints (for example `/mfa/associate`) with fetch.
- Challenge an enrolled out-of-band factor (SMS, voice, email, push) before `verify`; the challenge delivers the code. Verify an enrolled `otp` factor directly with `mfa.verify({ mfaToken, otp })`: on iOS/Android `mfa.challenge` only requests out-of-band challenges. A just-enrolled factor needs no separate challenge.
- `mfa.verify` via the hook stores the credentials and updates `user`. With the `Auth0` class, `auth0.mfa.verify` stores nothing: on iOS/Android call `await auth0.credentialsManager.saveCredentials(credentials)` (a no-op on web). Never use AsyncStorage or other local storage.
- `mfa_required` (with `error.json.mfa_token`) can also come from `getCredentials`/`getApiCredentials` renewal, passwordless `loginWithOTP`, `customTokenExchange` and `getTokenByPasskey`; handle it the same way. The hook's `error` holds it until `mfa.verify` succeeds, so don't render it as a failure.
- `mfa.*` rejects with `MfaError`: branch on `error.type` against the exported `MfaErrorCodes`. A rejected code usually arrives as `invalid_grant` → `MFA_ERROR`, not `INVALID_OTP`.
- `oobCode` is ephemeral: hold it in component state only for the exchange.
- `amr` and `acr` are stripped from the hook's `user` and from `parseIdToken()`; to read them, decode `credentials.idToken` yourself (for example with `jwt-decode`).

Tenant MFA setup, the step-up protocol values (`acr_values`, `max_age=0`) and `amr` claim values are SDK-independent and not covered here.
