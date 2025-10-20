# Generate Image Tags Composite Action

This composite action standardizes Docker image tagging across all workflows in this repository. It implements the tagging strategy from `deploy-code-to-backend.yml` and ensures consistency between automated (push-triggered) and manual (dispatch) deployments.

## Inputs

| Input | Required | Description | Example |
|-------|----------|-------------|---------|
| `image_type` | Yes | Type of image to tag | `common-base`, `lambda`, or `ecs` |
| `is_dev_account` | Yes | Whether deploying to development account | `true` or `false` |
| `branch_safe` | Yes | Branch name sanitized for tags | `main`, `feature-xyz` |
| `image_name` | No | Function name (lambda) or tag prefix (ecs) | `create-deal-card`, `organizations` |

## Outputs

| Output | Description | Example Value |
|--------|-------------|---------------|
| `commit_tag` | Immutable commit-specific tag | `abc1234` or `create-deal-card-abc1234` |
| `latest_tag` | Primary latest tag | `latest` or `create-deal-card-main-latest` |
| `dev_latest_tag` | Development branch-specific tag | `vc-dev-main-latest` |
| `env_latest_tag` | Environment-specific tag (ECS only) | `organizations-staging-latest` |
| `common_tag` | Tag for common-lambda-base (Lambda only) | `main-latest` |

## Usage Examples

### Common Lambda Base Image

```yaml
- name: Generate tags for common-lambda-base
  id: tags
  uses: ./.github/actions/generate-image-tags
  with:
    image_type: common-base
    is_dev_account: ${{ env.IS_DEV_ACCOUNT }}
    branch_safe: ${{ env.BRANCH_SAFE }}

- name: Build and push
  run: |
    docker build \
      -t "$ECR_REGISTRY/$ECR_REPOSITORY:${{ steps.tags.outputs.commit_tag }}" \
      -t "$ECR_REGISTRY/$ECR_REPOSITORY:${{ steps.tags.outputs.latest_tag }}" \
      ${DEV_LATEST_TAG:+-t "$ECR_REGISTRY/$ECR_REPOSITORY:${{ steps.tags.outputs.dev_latest_tag }}"} \
      src/common/
```

### Lambda Function Image

```yaml
- name: Generate tags for Lambda
  id: tags
  uses: ./.github/actions/generate-image-tags
  with:
    image_type: lambda
    is_dev_account: ${{ env.IS_DEV_ACCOUNT }}
    branch_safe: ${{ env.BRANCH_SAFE }}
    image_name: $(basename "$LAMBDA_FOLDER")

- name: Build and push
  run: |
    COMMON_IMAGE="${ECR_REGISTRY}/common-lambda-base:${{ steps.tags.outputs.common_tag }}"
    docker build \
      --build-arg COMMON_BASE_IMAGE=${COMMON_IMAGE} \
      -t "$ECR_REGISTRY/$ECR_REPOSITORY:${{ steps.tags.outputs.commit_tag }}" \
      -t "$ECR_REGISTRY/$ECR_REPOSITORY:${{ steps.tags.outputs.latest_tag }}" \
      ${DEV_LATEST_TAG:+-t "$ECR_REGISTRY/$ECR_REPOSITORY:${{ steps.tags.outputs.dev_latest_tag }}"} \
      "$LAMBDA_FOLDER"
```

### ECS Service Image

```yaml
- name: Generate tags for ECS
  id: tags
  uses: ./.github/actions/generate-image-tags
  with:
    image_type: ecs
    is_dev_account: ${{ env.IS_DEV_ACCOUNT }}
    branch_safe: ${{ env.BRANCH_SAFE }}
    image_name: ${{ matrix.tag_prefix || matrix.name || 'service' }}

- name: Build and push
  run: |
    docker build \
      -t "$ECR_REGISTRY/$ECR_REPOSITORY:${{ steps.tags.outputs.commit_tag }}" \
      ${LATEST_TAG:+-t "$ECR_REGISTRY/$ECR_REPOSITORY:${{ steps.tags.outputs.latest_tag }}"} \
      -t "$ECR_REGISTRY/$ECR_REPOSITORY:${{ steps.tags.outputs.env_latest_tag }}" \
      ${DEV_LATEST_TAG:+-t "$ECR_REGISTRY/$ECR_REPOSITORY:${{ steps.tags.outputs.dev_latest_tag }}"} \
      "$ECS_FOLDER"
```

## Tagging Strategy

### Development Account (non-main branches)
- **Commit Tag**: `{name}-{git-sha}` (immutable, traceable)
- **Latest Tag**: `{name}-{branch}-latest` (branch-specific)
- **Dev Latest Tag**: `vc-dev-{branch}-latest` (cross-service branch marker)

### Staging/Production Account (main branch)
- **Commit Tag**: `{name}-{git-sha}` (immutable, traceable)
- **Latest Tag**: `latest` (simple, standard tag)
- **Env Latest Tag**: `{name}-staging-latest` (for ECS services)

## Benefits

1. **Consistency**: Same tagging logic across all workflows
2. **Traceability**: Commit-specific tags enable rollbacks
3. **Isolation**: Development branches don't collide
4. **Simplicity**: Staging/prod use standard `latest` tag
5. **Maintainability**: Single source of truth for tag generation

