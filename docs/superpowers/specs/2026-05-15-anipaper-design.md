# Anipaper Design Spec

Date: 2026-05-15

## Summary

Anipaper is a full-stack, responsive anime wallpaper website. The first version is a personal/brand wallpaper site where administrators publish wallpapers and users browse, favorite, earn points, and spend points to download high-resolution watermark-free assets.

The product targets phones, tablets, and desktop browsers through one responsive web application. The visual direction is a premium dark anime gallery: image-first, minimal, refined, with subtle 4K and digital texture cues. Page entry, image reveal, and navigation should feel polished through parallax, smooth transitions, and restrained motion.

## Product Scope

### In Scope

- Public anime wallpaper browsing.
- Search, categories, and tags.
- Wallpaper detail pages with source and licensing information.
- Email OTP login through SMTP.
- User favorites.
- Points balance and ledger.
- Daily check-in rewards.
- Invitation links that reward the inviter after a new user completes first email login.
- High-resolution watermark-free downloads that require login and points.
- Watermarked preview and free low-resolution downloads.
- Admin-only wallpaper management.
- Local file storage for the first version, behind a storage abstraction that can later support object storage.
- PostgreSQL database managed through Prisma.

### Out of Scope For V1

- User-uploaded submissions.
- Paid memberships, orders, and payment integration.
- Complex admin dashboard analytics.
- Collections and homepage editorial layout management.
- Review or approval workflow.
- Adult or sensitive content publishing.
- Native Android, native iOS, mini-program, or separate mobile app builds.

## User Roles

### Visitor

Visitors can browse the home page, wallpaper listing, category pages, tag pages, and detail pages. They can search content and view watermarked previews. When they attempt to download a high-resolution watermark-free asset, the site prompts them to log in with email OTP.

### Logged-In User

Logged-in users can favorite wallpapers, view favorites, view point balance, view point ledger entries, check in once per day, copy their invite link, and spend points to download high-resolution watermark-free assets.

### Administrator

Administrators use the same email OTP login flow. A user is considered an administrator when their email is listed in the `ADMIN_EMAILS` environment variable.

Administrators can upload and edit wallpapers, set title and description, assign category and tags, set source metadata, upload original and device-specific assets, manage watermarked preview or free assets, configure the point price, publish or unpublish wallpapers, and delete wallpapers.

## Content Policy

Anipaper V1 is an all-ages anime wallpaper site. It should not include adult, explicit, or sensitive content features in the admin publishing flow.

Each wallpaper records a source type:

- `ORIGINAL`
- `LICENSED`
- `REPOSTED`
- `AI_GENERATED`

For reposted or licensed content, administrators should provide a source URL and licensing or attribution note. The public site should include a copyright page and takedown contact path.

## Download And Points Rules

The first version uses a simple points economy.

- Watermarked previews are free.
- Free low-resolution downloads are watermarked and do not cost points.
- High-resolution watermark-free downloads require login and points.
- Each wallpaper has a configurable point price. The default price is 10 points.
- Daily check-in grants a fixed reward. The default reward is 5 points.
- Inviting a new user grants the inviter a fixed reward after the invited user completes their first email login. The default reward is 20 points.
- Admins can manually add or subtract points and must provide a reason.
- All point changes are written to `PointLedger`.
- Download point deduction and download authorization must run in a server-side transaction.

## Technical Architecture

The project uses a single Next.js App Router application named `anipaper`.

- Frontend: Next.js App Router, React, TypeScript.
- Styling: Tailwind CSS.
- Motion: Framer Motion or Motion One.
- Database: PostgreSQL.
- ORM: Prisma.
- Auth: custom email OTP over SMTP.
- Storage: local file storage in V1 through a provider interface.
- Validation: Zod.
- Image rendering: `next/image`, lazy loading, blur placeholders, responsive sizes.

The monorepo-style single app keeps frontend pages, admin pages, API routes, server services, and shared components in one repository. This is the best fit for the first version because it keeps the product complete while avoiding the coordination overhead of a separate backend service.

## Module Boundaries

### Auth

Handles email OTP creation, rate limits, OTP verification, sessions, current user loading, and admin checks.

### Wallpapers

Handles wallpaper metadata, category and tag queries, source metadata, publishing status, slugs, and public listing/detail queries.

### Points

Handles point balance, point ledger writes, check-in rewards, invitation rewards, manual admin adjustments, and download deductions.

### Downloads

Checks login state, validates point balance, deducts points, records downloads, and returns authorized high-resolution assets.

### Admin

Protects admin routes and supports wallpaper create, edit, upload, publish, unpublish, and delete workflows.

### Storage

Defines a storage provider interface and local storage implementation. Application code should call the provider instead of directly hardcoding filesystem operations.

### Watermark

Defines which assets are watermarked and which are watermark-free. V1 may rely on administrator-uploaded watermarked assets. Automatic watermark generation can be added later behind this module.

### Mail

Defines a mailer interface and an SMTP implementation for OTP delivery.

## Data Model

### `User`

Stores email, display name, avatar URL, points balance, invite code, optional inviter, and timestamps.

### `EmailOtp`

Stores email, OTP hash, expiration time, used state, attempt count, and timestamps.

### `Session`

Stores user session tokens and expiration data for server-side authentication.

### `Wallpaper`

Stores title, slug, description, status, category, source type, author/source fields, licensing note, featured flag, point price, publish time, and timestamps.

### `WallpaperAsset`

Stores wallpaper asset records. Supported asset types:

- `original`
- `desktop`
- `mobile`
- `tablet`
- `preview_watermarked`
- `free_watermarked`

Each asset records path, width, height, file size, and MIME type.

### `Category`

Stores category name, slug, sort order, and timestamps.

### `Tag`

Stores tag name, slug, and timestamps.

### `WallpaperTag`

Join table for wallpapers and tags.

### `Favorite`

Stores user-to-wallpaper favorites.

### `PointLedger`

Stores all point changes, including amount, type, reason, user, related wallpaper, related invited user, and timestamps.

### `CheckIn`

Stores daily check-in records and prevents duplicate rewards on the same day.

### `Download`

Stores download records, including user, wallpaper, asset type, points charged, and timestamp.

## Pages

### Public Pages

- `/`
- `/wallpapers`
- `/wallpapers/[slug]`
- `/categories/[slug]`
- `/tags/[slug]`
- `/favorites`
- `/points`
- `/login`
- `/legal/copyright`

### Admin Pages

- `/admin`
- `/admin/wallpapers`
- `/admin/wallpapers/new`
- `/admin/wallpapers/[id]/edit`

### API Routes

- `/api/auth/request-otp`
- `/api/auth/verify-otp`
- `/api/auth/logout`
- `/api/wallpapers`
- `/api/wallpapers/[id]`
- `/api/favorites`
- `/api/points/check-in`
- `/api/points/invite`
- `/api/downloads/[wallpaperId]`
- `/api/admin/uploads`

## UX And Responsive Design

The home page uses a classic gallery layout: top navigation, search entry, category entry, a featured hero image, and a responsive wallpaper grid.

The site should feel immersive on mobile, efficient on tablet, and rich on desktop:

- Mobile: one or two column image flow, compact navigation, fixed detail-page action area where useful.
- Tablet: two or three column grid, collapsible filters.
- Desktop: four to six column grid, hover affordances for favorites, asset details, and download actions.

Motion should be premium but quiet:

- Hero entry uses subtle parallax.
- Image cards reveal progressively.
- Page transitions use short fades or soft movement.
- Image loading uses graceful blur or opacity transitions.
- Motion respects `prefers-reduced-motion`.

## Proposed File Structure

```text
anipaper/
  app/
    (public)/
      page.tsx
      wallpapers/page.tsx
      wallpapers/[slug]/page.tsx
      categories/[slug]/page.tsx
      tags/[slug]/page.tsx
      favorites/page.tsx
      points/page.tsx
      login/page.tsx
      legal/copyright/page.tsx
    admin/
      page.tsx
      wallpapers/page.tsx
      wallpapers/new/page.tsx
      wallpapers/[id]/edit/page.tsx
    api/
      auth/request-otp/route.ts
      auth/verify-otp/route.ts
      auth/logout/route.ts
      wallpapers/route.ts
      wallpapers/[id]/route.ts
      favorites/route.ts
      points/check-in/route.ts
      points/invite/route.ts
      downloads/[wallpaperId]/route.ts
      admin/uploads/route.ts
  prisma/
    schema.prisma
    seed.ts
  src/
    components/
      public/
        site-header.tsx
        wallpaper-grid.tsx
        wallpaper-card.tsx
        wallpaper-detail.tsx
        category-filter.tsx
        tag-filter.tsx
        points-panel.tsx
      admin/
        admin-shell.tsx
        wallpaper-form.tsx
        asset-uploader.tsx
        source-fields.tsx
      motion/
        parallax-hero.tsx
        reveal.tsx
        page-transition.tsx
      ui/
        button.tsx
        input.tsx
        dialog.tsx
        toast.tsx
    server/
      auth/
        otp-service.ts
        session-service.ts
        current-user.ts
        admin-guard.ts
      wallpapers/
        wallpaper-service.ts
        wallpaper-query.ts
        wallpaper-validation.ts
      points/
        point-service.ts
        check-in-service.ts
        invite-service.ts
      downloads/
        download-service.ts
      storage/
        storage-provider.ts
        local-storage.ts
      watermark/
        watermark-policy.ts
      mail/
        mailer.ts
        smtp-mailer.ts
    lib/
      env.ts
      prisma.ts
      slug.ts
      routes.ts
      constants.ts
    styles/
      globals.css
  uploads/
    wallpapers/
      .gitkeep
  docs/
    superpowers/
      specs/
  docker-compose.yml
  .env.example
  README.md
```

## Naming Rules

- Project directory: `anipaper`.
- Component files use kebab-case, for example `wallpaper-card.tsx`.
- Server service files use domain names, for example `point-service.ts`.
- Validation files use `*-validation.ts`.
- Prisma models use singular PascalCase, for example `Wallpaper` and `PointLedger`.
- API routes use resource and action names, for example `points/check-in` and `downloads/[wallpaperId]`.
- Uploaded files are grouped by wallpaper ID:

```text
uploads/wallpapers/{wallpaperId}/original.webp
uploads/wallpapers/{wallpaperId}/desktop.webp
uploads/wallpapers/{wallpaperId}/mobile.webp
uploads/wallpapers/{wallpaperId}/tablet.webp
uploads/wallpapers/{wallpaperId}/preview-watermarked.webp
uploads/wallpapers/{wallpaperId}/free-watermarked.webp
```

## Error Handling

- Form inputs are validated with Zod on the server.
- API responses return stable error codes and readable messages.
- UI displays validation and action failures through toast or inline form errors.
- OTP requests are rate-limited by email and request source.
- Downloads fail safely when the user is not logged in, lacks points, or the requested asset is missing.
- Point deduction and download record creation happen atomically.

## Testing Plan

The implementation plan should include focused tests for:

- OTP request and verification.
- Admin email authorization.
- Wallpaper create and edit validation.
- Point ledger writes.
- Daily check-in duplicate prevention.
- Invite reward idempotency.
- Download authorization and point deduction.
- Public wallpaper search, category, and tag queries.
- Responsive UI smoke checks for mobile, tablet, and desktop.

## Implementation Notes

- The first implementation should scaffold the project, database schema, environment configuration, and core layouts before building advanced motion.
- Watermark automation is not required in V1. The admin flow may upload watermarked preview assets directly.
- The storage provider boundary should be created in V1 so object storage can be added later without changing feature code.
- The `.superpowers/` brainstorm companion directory should remain untracked.
