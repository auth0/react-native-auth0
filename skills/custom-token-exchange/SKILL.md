---
name: custom-token-exchange
description: Use when adding Custom Token Exchange (exchanging an external or legacy token for Auth0 tokens) to an app built with react-native-auth0 — signing the user in with the exchanged token through the hook or the Auth0 class.
metadata:
  library_version: 6.2.1
---

# react-native-auth0 — Custom Token Exchange

**Minimum version:** 5.4.0.

Options are camelCase. The `useAuth0()` hook stores the credentials and updates `user`.

```tsx
import { Button } from 'react-native';
import { useAuth0 } from 'react-native-auth0';

function PartnerSignIn({ externalToken }: { externalToken: string }) {
  const { customTokenExchange } = useAuth0();

  const signIn = async () => {
    await customTokenExchange({
      subjectToken: externalToken,
      subjectTokenType: 'urn:acme:legacy-token',
      audience: 'https://api.example.com',
      scope: 'openid profile email offline_access',
    });
  };

  return <Button title="Sign in" onPress={signIn} />;
}
```

## Gotchas

- On iOS and Android, `new Auth0({...}).customTokenExchange()` returns `Credentials` but does **not** store them. Prefer the hook; with the class, call `await auth0.credentialsManager.saveCredentials(credentials)`.
- Without `offline_access` no refresh token is issued, so `getCredentials()` can't renew after the access token expires.
- Delegation (5.11.0+): pass `actorToken` together with `actorTokenType`; one without the other rejects with `invalid_actor_token_parameters` before any request, and Auth0 then issues no refresh token.

Tenant setup (client enablement, the Custom Token Exchange Action and profile), `subject_token_type` rules, and CTE error codes are SDK-independent and not covered here.
