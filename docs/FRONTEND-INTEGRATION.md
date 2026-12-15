# Vibusic React integration guide

## 1. API client

```js
import axios from 'axios';
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  timeout: 15000,
  withCredentials: true
});
api.interceptors.request.use(config => {
  const token = sessionStorage.getItem('sw-access-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

For production, prefer a secure token/session strategy; do not put refresh tokens in localStorage. If access tokens are stored in memory, refresh on app startup using the HttpOnly refresh cookie.

## 2. Replace the direct JioSaavn adapter

Map existing frontend methods to:
- `musicApi.searchSongs(q,p,l)` -> `GET /music/search/songs?query=q&page=p-1&limit=l`
- `musicApi.searchArtists(q)` -> `GET /music/search/artists?query=q`
- `musicApi.searchAlbums(q)` -> `GET /music/search/albums?query=q`
- `musicApi.searchPlaylists(q)` -> `GET /music/search/playlists?query=q`
- `musicApi.songs()` -> `GET /music/trending` or `/music/discover`
- `musicApi.song(id)` -> `GET /music/songs/:id`
- `musicApi.suggestions(id)` -> `GET /music/songs/:id/suggestions`

The API responds in `{success,message,data}`. Example search songs payload:
```json
{
  "success": true,
  "message": "Songs found.",
  "data": {
    "songs": [
      {"id":"provider-song-id","title":"Song title","artist":"Artist","album":"Album","image":"https://...","duration":210,"audio":[{"quality":"320kbps","url":"https://..."}]}
    ]
  },
  "pagination":{"page":0,"limit":20,"count":1}
}
```
The audio array may be empty if the provider does not return a playable URL. Do not infer a URL.

## 3. Authentication

Registration:
```js
await api.post('/auth/register',{name,username,email,password,confirmPassword});
```
Login:
```js
const {data}=await api.post('/auth/login',{identity:emailOrUsername,password});
sessionStorage.setItem('sw-access-token',data.data.accessToken);
```
Use `/auth/refresh` on app startup or after an expired access token. Logout calls `POST /auth/logout` with bearer access token and clears the in-memory/session access token. The response includes a sanitized user object.

## 4. Likes and playlists

- Like: `POST /users/me/liked-songs/:songId` with song metadata.
- Unlike: `DELETE /users/me/liked-songs/:songId`.
- List: `GET /users/me/liked-songs`.
- Create playlist: `POST /playlists` with `{name}`.
- Add track: `POST /playlists/:playlistId/songs` with `{song:{songId,title,artist,image,duration}}`.
- List playlists: `GET /playlists`.

All require a valid access token. A guest should retain local-only temporary state only if the UI explicitly labels it as local.

## 5. Offline downloads

The frontend writes the actual audio `Blob` into IndexedDB. Only after the transaction completes should it call `POST /users/me/downloads` with metadata and `localStored:true`. Removing metadata on the backend does not remove the IndexedDB blob; call both operations.

## 6. Listening history

Call `POST /users/me/history` when playback starts or reaches a meaningful threshold, not on every `timeupdate`. Example:
```js
await api.post('/users/me/history',{
  songId:song.id,title:song.title,artist:song.artist,
  image:song.image,duration:song.duration,completed:false
});
```

## 7. Notifications and settings

- `GET /notifications/unread-count`
- `GET /notifications`
- `PATCH /notifications/:id/read`
- `GET/PATCH /users/me/settings`

The current uploaded frontend has demo notifications; connect the bell UI to these endpoints for persistent server notifications.
