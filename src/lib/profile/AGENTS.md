# Profile image context

- Use `avatar-raster.ts` to validate and encode uploads and stored raster images before public delivery. Run Sharp on the server.
- Use `avatar-source.ts` to produce the image source for profile and session responses. The public avatar route serves raster content or an error. An approved HTTPS image source can go directly to the browser.
- The avatar contract and cache requirements are in [spec 0022](../../../docs/specs/0022-account-data-protection-repairs/0022-avatar-handling.md).

_Drafted by /sync from the introducing change, worth a quick human pass._
