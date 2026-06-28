# Algorithmic_Trading_Simulator

## Guidelines

### Repository Setup

1. Clone the repository:
   ```bash
   git clone <repository_url>
   ```

### Working on a Feature (Git Workflow)

We use the `develop` branch for all active development. **Do not commit directly to the `main` branch.**

#### 1. Sync with `develop`

Before starting a new feature, ensure your local `develop` branch is up to date:

```bash
git checkout develop
git pull origin develop
```

#### 2. Create a Feature Branch

Create a new branch for your feature off `develop` using a descriptive name:

```bash
git checkout -b feat/your-feature-name
```

#### 3. Make Changes and Commit

Make your code changes, stage them, and commit with a clear message:

```bash
git add .
git commit -m "feat: descriptive message about your changes"
```

#### 4. Push Your Feature Branch

Once your work is complete and committed, push your branch directly to the remote repository:

```bash
git push -u origin feat/your-feature-name
```

#### 5. Open PR and Check Conflicts on GitHub

On GitHub, select the develep branch and click **Compare & pull request** for your pushed feature branch, then confirm the branch selectors are:

- **base** = `develop` (the branch you want to merge _into_)
- **compare** = `feat/your-feature-name` (the branch you want to merge _from_)

Use the compare view to review the changes and check if GitHub shows merge conflicts before creating the PR.

#### 6. If Conflicts Exist, Sync `develop` into Your Feature Branch

If the PR shows conflicts, bring the latest `develop` into your feature branch:

```bash
git checkout develop
git pull origin develop
git checkout feat/your-feature-name
git merge develop
```

Resolve conflicts in your editor, then commit and push:

```bash
git add .
git commit -m "chore: resolve merge conflicts with develop"
git push origin feat/your-feature-name
```

#### 7. Merge PR

After conflicts are resolved and checks pass, the PR can be reviewed and merged by a seniors.

