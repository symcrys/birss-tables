# Security

Only the latest version is supported.

## Reporting a vulnerability

Please do **not** open a public issue. Open a private report under
**Security → Report a vulnerability**
([how this works](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability)).
Helpful are the affected version, browser and device, and the steps that show the problem.

## What the app assumes

- A static web page: no server code, no account, no data sent anywhere. The web host receives the
  usual request data.
- The browser stores the chosen language and theme (`birss-tables-language`, `birss-tables-theme`) and,
  for use without a network, a copy of the app's own files.
- Nothing is loaded from third parties: no fonts, scripts or analytics.
- Values from the address and from storage are untrusted: they are checked before use.
