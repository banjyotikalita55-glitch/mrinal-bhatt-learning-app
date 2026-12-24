# Mrinal ভট্ট — Learning space

A responsive React + TypeScript learning hub for Classes 6–12, with sample quizzes, study-resource previews, an example doubt-solver, and links to official Indian education portals.

## Run locally

```sh
npm install
npm run dev
```

## Build and share

```sh
npm run build
npm run preview
```

Deploy the contents of `dist/` to a static host that serves the site over HTTPS. For GitHub Pages, first enable Pages in **Settings → Pages** and select **GitHub Actions** as the build source; then the included workflow publishes after pushes to `main`. Chrome can then offer **Install app**; visitors can use **Share** to share the hosted URL. The development preview link is temporary and is not a permanent public website.

The app shell is cached for basic offline startup after the first successful visit. External portals and any online content still require a network connection.

## Study resources and publishing

The resource shelf includes sample in-app items and links to free Khan Academy lessons and official NCERT, ePathshala, DIKSHA, CBSE Academic, JEE Main, NEET UG, CUET UG, JEE Advanced, and NTA portals. It links learners to source sites rather than copying their books, PDFs, or question banks. Add only content that is openly licensed or that you have permission to distribute; check the source’s current terms before redistributing material.

The doubt-solver currently uses example responses in the browser. It is not connected to a hosted AI model or student-data backend.

This project builds a web app/PWA, not a Play Store release. A Play Store listing requires Android packaging/signing (such as a Trusted Web Activity), store assets, a Google Play developer account, and submission/review by Google. No store publication is configured here.
