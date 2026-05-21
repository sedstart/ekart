# Postman Collection

Open or import these files in Postman:

- [ekart.postman_collection.json](/Users/atmaramn/data/work/gh/sampleapps/ekart/postman/ekart.postman_collection.json:1)
- [local.postman_environment.json](/Users/atmaramn/data/work/gh/sampleapps/ekart/postman/local.postman_environment.json:1)

Recommended flow:

1. Import the collection and the local environment.
2. Select the `eKart Local` environment.
3. Run `Auth/Register` or `Auth/Login`.
4. Postman will retain the `ekart_session` cookie in its cookie jar.
5. Run `Cart`, `Checkout`, and `Orders` requests after login.

Default variables:

- `baseUrl`: `http://localhost:9090`
- `productId`: `1`
- `userEmail`: `alex@example.com`
- `userPassword`: `Password@123`

If you want to import directly from GitHub, use the raw file URL for the collection or environment JSON after pushing this folder.
