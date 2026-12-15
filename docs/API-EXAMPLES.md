# API request examples

All endpoints are prefixed with `http://localhost:5000/api/v1`.

```bash
# Health
curl http://localhost:5000/health

# Search music
curl "http://localhost:5000/api/v1/music/search/songs?query=Atif%20Aslam&page=0&limit=20"

# Register
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Demo User","username":"demo_user","email":"demo@example.com","password":"ExamplePass123","confirmPassword":"ExamplePass123"}'

# Protected endpoint
curl http://localhost:5000/api/v1/users/me \
  -H "Authorization: Bearer ACCESS_TOKEN"

# Create playlist
curl -X POST http://localhost:5000/api/v1/playlists \
  -H "Authorization: Bearer ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"My Favorites","visibility":"private"}'
```

Never use the demo credentials above for a real account.
