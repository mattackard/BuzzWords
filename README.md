### Buzz Co

Buzz Co is a single page app for a fictional tech company that doesn't exactly know what they are doing. It uses React, Vite, and styled-components, and is hosted at https://mattackard.github.io/BuzzWords/.

Use Node.js 26.15.1 or newer (`nvm install` / `nvm use` with the included `.nvmrc`).

```sh
npm ci
npm start
```

The development site is served at http://localhost:5173/BuzzWords/.

```sh
npm test          # Run tests once
npm run build    # Build the static site into build/
npm run preview  # Preview the production build
npm audit        # Check all dependencies for known vulnerabilities
npm run deploy   # Build and publish build/ to the gh-pages branch
```

The Vite base path is `/BuzzWords/`, matching the GitHub Pages repository URL. If you change the hosting path, update `base` in `vite.config.js`.

For the contact form, copy `.env.example` to `.env.local` and set your EmailJS template ID and public key. The current SDK uses the account's default email service. When migrating an existing environment, rename `REACT_APP_EMAILJS_TEMPLATEID` to `VITE_EMAILJS_TEMPLATEID` and `REACT_APP_EMAILJS_USERID` to `VITE_EMAILJS_USERID`. These values are included in the browser bundle; use only an EmailJS public key. Restart the development server or rebuild after changing them.

CI runs a clean install, tests, production build, and dependency audit. Dependabot checks npm dependencies and GitHub Actions monthly, with npm updates grouped into a single pull request.
