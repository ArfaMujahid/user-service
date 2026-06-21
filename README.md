# user-service

Owns user data; the source of truth for whether a user exists. Independent repo,
consumed as a submodule by the [`AISLCTesting`](https://github.com/arfamujahid12/AISLCTesting) workspace.

```bash
npm start   # -> http://localhost:8081
curl localhost:8081/users
curl localhost:8081/users/u_1
```

See [`CLAUDE.md`](./CLAUDE.md) for responsibilities and rules.
