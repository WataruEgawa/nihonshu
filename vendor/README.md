# vendor

Third-party browser builds, copied as is (no bundler in this app).

- `supabase.js`: `@supabase/supabase-js` 2.120.0, `dist/umd/supabase.js` (MIT). Defines the global `supabase`.
  To upgrade: `npm pack @supabase/supabase-js`, copy `package/dist/umd/supabase.js` here and update the version in its first line and here.
