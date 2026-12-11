# Deploy Class Attendance to GitHub Pages from Visual Studio

This is a static React + Vite app. GitHub Pages hosts the compiled `dist` folder;
the included GitHub Actions workflow installs, tests, builds, and deploys it.
These instructions also work from the integrated terminal in Visual Studio Code.

## 1. Install the prerequisites

- Install Git for Windows and Node.js 22 LTS (22.12 or newer).
- Restart Visual Studio after installing them so its terminal gets the updated PATH.
- Open the project folder containing `package.json` in Visual Studio.
- Open **View → Terminal** (or **Tools → Command Line → Developer PowerShell**
  if your Visual Studio version does not offer an integrated terminal).
- Run these commands from the project root:

```powershell
node --version
git --version
npm install --global pnpm@10.34.3
pnpm --version
pnpm install --frozen-lockfile
node --experimental-strip-types --test tests/attendance.test.mjs
pnpm build --base ./
```

The build must finish successfully and create `dist`. Relative asset paths
(`--base ./`) support both `username.github.io/repository/` project sites and root sites.
Do not upload raw TSX files as the website or commit `node_modules`/`dist`.

## 2. Create and connect a GitHub repository

1. Sign in to GitHub and create a **public** repository named `class-attendance`.
   Public repositories support Pages on GitHub Free. Private-repository availability
   depends on your GitHub plan.
2. For a new repository, leave its README, license, and `.gitignore` options unchecked
   so the remote starts empty.
3. In the Visual Studio terminal, check the local repository first:

```powershell
git status
git remote -v
```

If this folder is not already a Git repository, run `git init -b main`.
If it is already a repository, do not reinitialize it.

If no `origin` remote exists, connect the new repository:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/class-attendance.git
```

Replace `YOUR_USERNAME` with your GitHub username. If `origin` already points to
the intended repository, leave it alone. If it points somewhere else, either use
that repository or intentionally update it with
`git remote set-url origin https://github.com/YOUR_USERNAME/class-attendance.git`.
Do not change a remote that contains work you need without checking it first.

## 3. Enable Pages before pushing

In your GitHub repository, open **Settings → Pages → Build and deployment → Source**
and select **GitHub Actions**. Ensure Actions is allowed under
**Settings → Actions → General**.

The workflow is stored at `.github/workflows/deploy-pages.yml`. It triggers on
pushes to `main` or `master` and can also be run manually.

## 4. Commit and push

Review **Git Changes** in Visual Studio and stage only the intended project files.
Keep `pnpm-lock.yaml`, `.github/workflows/deploy-pages.yml`, and
`.figma/make/site.json` tracked: the Vite configuration imports the site configuration.
Never stage secrets, `.env` files, `node_modules`, or generated `dist` files.

For a fresh local repository, these terminal commands are equivalent after review:

```powershell
git add .
git diff --cached --stat
git commit -m "Add Class Attendance application and Pages deployment"
git push -u origin HEAD
```

GitHub may ask you to sign in through your browser or Git Credential Manager.
Use that sign-in flow, not your GitHub account password as a Git password.
If Git says there is nothing to commit, push the existing commits instead.
Do not force-push to resolve a rejected push; fetch and reconcile remote changes.

If your branch is neither `main` nor `master`, add its name to the workflow's
`push.branches` list or merge the changes into the repository's default branch.

## 5. Verify the deployment

1. Open the repository's **Actions** tab.
2. Select **Deploy to GitHub Pages** and wait for both `build` and `deploy` to finish.
3. Open **Settings → Pages** and use the published website link, usually:
   `https://YOUR_USERNAME.github.io/class-attendance/`.
4. Check that the page and styles load, the full Class value includes its block,
   and you can create sessions for different subjects on the same date.
5. Future pushes to `main` or `master` rebuild and update the website automatically.
   You can also use **Actions → Deploy to GitHub Pages → Run workflow** after the
   workflow exists on the default branch.

If the workflow fails, inspect the failed step in Actions:

- **Dependency installation:** commit the matching `pnpm-lock.yaml`; use the
  pinned pnpm version above.
- **Pages configuration/deployment:** confirm Source is **GitHub Actions**, Actions
  is enabled, and repository environment rules allow deployment to `github-pages`.
- **Blank page or missing JavaScript:** confirm the build uses `pnpm build --base ./`
  and the uploaded artifact is `dist`, not the source folder.
- **Missing site configuration:** ensure `.figma/make/site.json` is included in Git.
- **No workflow run:** check the pushed branch is `main` or `master`.

## Data and duplicate-session behavior

- Sessions match on **subject name + course code + attendance date**, not block.
  Matching ignores casing, leading/trailing spaces, and repeated whitespace.
- A different subject or course code can create a new session on the same day.
  The same subject/code can be used again on a later date.
- Program, year, and block still select the students loaded onto the attendance sheet.
- This prototype stores students, attendance records, and theme preferences in
  the current browser's localStorage. GitHub Pages does not provide a database.
  Data is not shared across devices, users, browsers, or domains, and clearing
  browser data removes it. Existing Figma-preview data does not migrate to the
  GitHub Pages domain.
- Do not put real student records into public source files. This prototype has
  no authentication or server-side access controls and is not a secure shared
  student-record system.

The workflow can be verified locally through its test and build commands, but
an actual GitHub deployment can only be confirmed after pushing to your own
repository and seeing a successful Actions run.
