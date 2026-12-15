# Test fixtures

`self-signed.crt` / `self-signed.key` are a throwaway key pair generated for one
purpose: prove that `lib/pinned-fetch.ts` connects to the pinned address and still
rejects an untrusted certificate. The transport never trusts this certificate, so
the files are not secrets and are not used anywhere else.

Regenerate with:

```bash
MSYS2_ARG_CONV_EXCL='*' openssl req -x509 -newkey rsa:2048 -nodes -days 3650 \
  -subj '/CN=self-signed.test' \
  -keyout tests/fixtures/self-signed.key -out tests/fixtures/self-signed.crt
```
