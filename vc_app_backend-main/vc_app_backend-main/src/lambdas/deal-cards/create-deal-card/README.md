# Create Deal Card

## Description

This folder contains the lambda function that'll be used to create a deal card.  There are two ways that this function can be invoked:

1) User can trigger via the GUI
2) When the process email function triggers this funvtion

### 📌 Required Parameters

These **must** be included in the request body:

| Field         | Type   | Description                             |
|---------------|--------|-----------------------------------------|
| `name`        | string | Company name for the deal               |
| `description` | string | Company description or summary          |

---

### 🟡 Optional Parameters

These can be included to provide additional data:

| Field           | Type                    | Description |
|------------------|-------------------------|-------------|
| `deal_source`    | string (enum)           | One of `"email"`, `"platform"`, or `"internal"` (defaults to `"internal"` if omitted) |
| `user_source_id` | string (UUID)           | Optional ID for the user who submitted the deal |
| `custom`         | object `{ fieldset_id: value }` | Custom field values keyed by fieldset UUIDs |
| `files`          | list of UUID strings    | File IDs (must belong to the organization) |
| `users`          | list of objects         | Users associated with the deal (either existing or placeholders) |

---

### 👤 User Object Format

Each user object in the `users` array can follow one of two patterns:

**1. Existing user reference:**

```json
{
  "user_id": "uuid",
  "organization_id": "uuid",
  "involvement_role": "string"
}
```
### 🧪 Example JSON Payload

```json
{
  "name": "Acme Corp",
  "description": "AI-powered rocket shoes",
  "deal_source": "email",
  "user_source_id": "123e4567-e89b-12d3-a456-426614174000",
  "custom": {
    "d3b07384-d9a1-11ec-9d64-0242ac120002": "https://acme.ai",
    "d3b07384-d9a1-11ec-9d64-0242ac120003": ["a1b2c3d4-e5f6-7890-abcd-1234567890ef"]
  },
  "files": [
    "a1b2c3d4-e5f6-7890-abcd-1234567890ef"
  ],
  "users": [
    {
      "user_id": "d7a8fbb3-d9a1-11ec-9d64-0242ac120002",
      "organization_id": "c0ffee00-0000-0000-0000-000000000000",
      "involvement_role": "Lead Investor"
    },
    {
      "email": "jane@example.com",
      "first_name": "Jane",
      "last_name": "Doe",
      "involvement_role": "Mentor"
    }
  ]
}
```

