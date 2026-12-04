# Security Checklist

| Control | Status |
|---|---|
| RLS enabled on every table | ✅ tested |
| Private media buckets; signed URLs (5 min) via edge function | ✅ |
| Storage writes limited to user's own folder | ✅ tested |
| Sessions in Keychain/Keystore (expo-secure-store) | ✅ |
| PKCE auth flow | ✅ |
| No secrets in repo; `.env` ignored; anon key only in client | ✅ |
| Input validation client-side + DB check constraints | ✅ |
| Search input sanitised against PostgREST filter injection | ✅ tested |
| Password reset does not reveal account existence | ✅ |
| File-size & MIME limits (DB + buckets) | ✅ |
| Blocking, reporting, moderation roles, audit log | ✅ DB |
| Role escalation prevented | ✅ tested |
| Contacts never requested; READ_CONTACTS blocked | ✅ |
| Auth rate limits | ⚙️ set in Supabase dashboard (config.toml values provided) |
| API rate limiting for edge functions | ⏳ Phase 4 |
| Age gate (13+, 13–17 safer defaults) | ⏳ schema ready (`age_bracket`), UI Phase 4 |
| Content moderation tooling | ⏳ Phase 7 admin app |
| Account deletion in-app | ⏳ before public release |
| Privacy policy & terms | ⏳ needs legal text from owner |
