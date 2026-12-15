# Avatar handling

## Summary

A user saves a small raster picture, an image made from pixels. The public avatar route serves a server generated WebP or an error response. This slice covers **AC-4** in the [repair plan](index.md).

## Design

Keep owner only PATCH at `/api/profile/avatar` and public GET with an optional `u` query. The session account supplies the owner for writes and supplies the default id for reads with no query. Keep the existing anonymous 401 with no id, 404 for an absent image, and the PATCH envelope with the saved image. Clear the image with null and keep the existing empty string alias. Store canonical WebP as the existing nullable `User.image` data URI.

Read at most 72 KiB of request body before JSON parsing, enforcing the bound even without a declared content length. Accept strictly encoded base64 for PNG, JPEG and WebP only. Require exact MIME and signature agreement, a decoded size at most 51,200 bytes, a single frame and input dimensions at most 1024 by 1024 pixels. Reject malformed JSON, an unsupported format, MIME disagreement and decoder warnings with the current user facing validation outcome. Reject oversized request bodies with 413. Use Sharp on the Node runtime, with input pixel and processing limits applied before decoding. Use at most two concurrent transformations per process with no waiting queue, a two second decoder timeout and a 503 busy outcome. Only persist after successful full decoding with orientation applied, resizing within 256 by 256, and WebP encoding with metadata stripped. Require output within 51,200 bytes. A failed upload leaves the previous value intact.

Apply the same raster checks and output encoding before public delivery of any stored data URI. Do so for records written before rollout as well as newly uploaded images, while rejecting other string formats before decode. Invalid legacy data returns 404. App image rendering uses initials on a failed image load. The GET body and length come from the encoder and a fixed `image/webp` content type. Apply `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'; sandbox`, and `Cache-Control: no-store`. Use `v=2` in app generated avatar links as a cache namespace. Every URL version reads the current image, and removal yields 404. Purge all query variants of the avatar route from the CDN or reverse proxy cache. If the operator cannot confirm the purge, require a cache bypass for that route before returning traffic to it.

Keep supported OAuth profile pictures as direct external HTTPS image URLs for browser display. Application profile and session serializers may pass a bounded HTTPS OAuth URL through as an image source if it has no credentials and is outside the Bosla origin. URLs from the database are never turned into redirects from the public avatar endpoint, fetched by the avatar service or used as input to an image optimizer. Use the common image mapping for credentials sessions, OAuth sessions and profile API output. For stored data images, return the new avatar route URL to these consumers instead of reflecting the original data URI. Crop clients continue to use PATCH to update and clear the image and revalidate the same localized pages.

## Build and verification

Start with the ordinary crop flow, then exercise the same route through the server with small inert PNG, JPEG and WebP fixtures. Cover type mismatch, vector format, corrupt and truncated images, a large body, excess dimensions, multiple frames, decoder timeout, capacity, owner denial and clear. Assert that failed writes preserve the existing picture. Seed both valid and unsupported stored images and check that only a canonical raster can be returned publicly. Use a disposable browser profile to check headers, direct navigation and the initials fallback. Verify that OAuth pictures use the external image source and make no avatar redirect.

## Rationale

A server generated raster avoids serving uploaded bytes as a document and gives the server a known media type. Public avatar lookup still works for the existing route. Direct display preserves OAuth pictures while keeping external URLs out of the avatar handler.
