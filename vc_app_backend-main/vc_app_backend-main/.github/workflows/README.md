# GitHub Workflows

This folder contains workflows that build, push, and deploy Venture Connect backend artifacts (Lambdas, ECS, and database schema), plus utilities to dispatch builds to an infrastructure repo.

## Workflows

### deploy-code-to-backend.yml
- Purpose: Build and push Docker images for Lambda functions and ECS services on every push; optionally update deployed Lambda/ECS.
- Trigger: push to any branch.
- Change detection: Uses `dorny/paths-filter` to decide which targets to build per path changes (common/lambda/service-specific).
- Matrix: Reads `.github/workflows/dispatch-matrix.json` to define Lambda/ECS targets.
- Common base image:
  - Builds `common-lambda-base` only if `src/common/**` changed.
  - Tags pushed: commit SHA, environment-latest (dev: `{branchSafe}-latest`, non-dev: `latest`), and dev convenience tag `vc-dev-{branchSafe}-latest`.
- Environment rules (per job, based on `github.ref_name`):
  - `main` → environment `staging`, non-dev account behavior
  - non-main → environment `development`, dev account behavior
- Lambda image build and update:
  - Builds per target, using the common base image from ECR.
  - Tags pushed: commit tag, environment-latest, and dev-latest when applicable.
  - Updates the Lambda function to the new image. Function name is computed as:
    - Dev: `vc-dev-{branchSafe}-{sanitizedName}`
    - Staging: `vc-staging-{sanitizedName}`
    - `sanitizedName`: lowercase, non-alphanumerics removed; truncated to 64 chars.
  - In dev, if an ECR repo `{branchSafe}-{repo}` exists, it is preferred.
- ECS image build and optional service update:
  - Vendors common code into the build context.
  - Tags pushed: commit tag; `latest` and/or environment-latest.
  - Optional service update computes names:
    - Cluster: Dev `vc-dev-{branchSafe}-cluster`, Non-dev `vc-{environment}-cluster`
    - Service: Dev `vc-dev-{branchSafe}-{ecsName}`, Non-dev `vc-{environment}-{ecsName}`
    - Both truncated to 255 chars; `{ecsName}` is sanitized to lowercase alphanumerics and dashes.
- AWS auth: Assumes `arn:aws:iam::<accountId>:role/vc-github-oidc-role` via OIDC.

Required configuration (secrets/vars):
- `CDK_STAGING_ACCOUNT` (secret)
- `CDK_DEVELOPMENT_ACCOUNT` (secret)

### deploy-database-to-backend.yml
- Purpose: On push, when database files changed, dispatch a schema workflow to the infra repo.
- Trigger: push to any branch; gated by changes under:
  - `dbs/db.changelog-master.yaml`
  - `dbs/sql/**`
  - `dbs/changelog/**`
- Behavior:
  - Uses a GitHub App token to dispatch `vars.INFRA_DB_WORKFLOW_FILE` in `vars.INFRA_OWNER/vars.INFRA_REPO`.
  - Dispatch `ref`: if the same branch exists in the infra repo, use it; otherwise fall back to `main`.
  - Inputs payload:
    - `environment`: `staging` when branch is `main`, otherwise `development`.
    - `schema_ref`: current workflow branch (`github.ref_name`).

Required configuration (secrets/vars):
- `APP_ID` (secret), `APP_PRIVATE_KEY` (secret)
- `INFRA_OWNER` (var), `INFRA_REPO` (var), `INFRA_DB_WORKFLOW_FILE` (var)

### dispatch-deploy-to-ecr.yml
- Purpose: Manually dispatch builds to push Docker images for selected Lambda and ECS targets to ECR.
- Trigger: `workflow_dispatch` with inputs:
  - `repositories`: Comma/newline-separated list of repos to build (must match entries in `dispatch-matrix.json` `include` list).
  - `aws_account_id`: Target AWS account ID.
  - `environment` (optional): Used to compose latest tags in dev accounts.
  - `resource_prefix` (optional): Prefix to prefer env-unique ECR repos in dev accounts.
- Behavior:
  - Filters the matrix to the requested targets.
  - Optionally builds `common-lambda-base` when requested.
  - Builds and pushes images; does not update running Lambda functions.
- AWS auth: Assumes `arn:aws:iam::<inputs.aws_account_id>:role/vc-github-oidc-role` via OIDC.

### dispatch-infra-on-branch-create.yml
- Purpose: On branch creation, dispatch an infra workflow in the infra repo with the new branch as input.
- Trigger: `create` (branches only).
- Behavior:
  - If the branch exists in the infra repo, dispatch against that ref; else fall back to `main`.
  - Sends `{ branch: <createdBranch> }` as inputs.

Required configuration (secrets/vars):
- `APP_ID` (secret), `APP_PRIVATE_KEY` (secret)
- `INFRA_OWNER` (var), `INFRA_REPO` (var), `INFRA_WORKFLOW_FILE` (var)

### dispatch-matrix.json
- Defines buildable targets for Lambdas and ECS under an `include` array.
- Each entry typically contains:
  - `kind`: `lambda` or `ecs`
  - `name`: human-friendly name
  - `repo`: ECR repository name
  - `folder`: path to Docker build context
  - Optional: `filter` (name that matches a `paths-filter` output), `tag_prefix`, etc.

## Conventions
- Branch-safe name: derived from `github.ref_name`, lowercased, non-alphanumerics collapsed to dashes.
- Dev ECR repos: if `<branchSafe>-<repo>` exists, builds push there; otherwise use shared repo `<repo>`.
- Image tags:
  - Immutable: `<functionOrService>-<gitSha>`
  - Mutable latest: `latest` (non-dev), `<function>-<branchSafe>-latest` (dev), plus `vc-dev-<branchSafe>-latest` for the common base.
- Lambda function name (deployed): see rules under `deploy-code-to-backend.yml` above.
- ECS cluster/service names (when updating): see rules under `deploy-code-to-backend.yml` above.

## Troubleshooting
- OIDC AssumeRole failures: verify role `vc-github-oidc-role` trust policy includes this repo and audience `sts.amazonaws.com`.
- Missing ECR repository: workflows create repos when needed (dispatch-deploy) or skip gracefully (push workflows).
- Common base not found: ensure the common base job ran and pushed tags expected by the Lambda builds.
