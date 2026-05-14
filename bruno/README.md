# Bruno Collection

Open the `bruno/` folder in Bruno.

Recommended flow:

1. Select the `local` environment.
2. Run `Auth/Register` or `Auth/Login`.
3. Bruno will keep the `ekart_session` cookie for subsequent authenticated requests.
4. Run cart, checkout, and orders requests after login.

Collection variables:

- `baseUrl`: defaults to `http://localhost:9090`
- `productId`: defaults to `1`
