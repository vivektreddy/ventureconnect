## About

The Lambdas folder contains the backend logic for Venture Connector to work correct.

## Setting up UT environment
Navigate to lambda-specific directory.

```bash
python -m venv .venv
source .venv/bin/activate
ln -s ../common/ ./vc
```

## Running Local Request

Due to AWS Lambda being an event-driven system, requests are formed quite different compared when to testing in Dockerized containers running outside of AWS Lambda.  When hitting API Gateway, headers and body parameters are formed within the event object.

For sending requests to a Docker host, please observe the below

### Setup

```bash
cp .env.template .env      # Step 1 - create .env file
# Step 2 - update the env file with your AWS access and secret access keys
# Step 3 - open Docker Desktop to start the daemon (or just start the daemon)
./generate_docker_compose.sh   # Step 4 - generate docker-compose file
./run_local_environment.sh     # Step 5 - preferred start script
```

### Url

For Dockerized containers on localhost, you can make calls to the following URL:

`http://localhost:{port}/2015-03-31/functions/function/invocations`

For the port, it refers to the lambda funcction you want to test.  This assumes that you're running a Docker composed instance

### Request object


```json
{
  "headers": {
    "x-user-id": "{{User_ID}}",
    "x-organization-id": "{{Organization_ID}}"
  },
  "body": {
    "name": "Test Card 2",
    "description": "Re-test"
  }
}
```

## Endpoints

### Organization
* [__POST /setup__](/src/lambdas/setup-organization) - Sets up an organization after a user signs up

### Users
* __POST /user__ - Creates a user to an organization and sends an invite e-mail.
* __POST /users__ - Creates multiple users to an organization and sends an invite e-mail.
* __POST /user/finish__ - Finishes up the user creation process (may not be needed)
* __GET /user/{id}__ - Gets information about a particular user in the organization
* __GET /users__ - Gets information about all users in the organization
* __PUT /user/{id}__ - Updates information about the user
* __DELETE /user/{id}__ - Removes a user from the system.
* __POST /users/delete__ - Deletes multiple users from the organization

### FieldSet
* [__POST /fieldsets__ ](/src/lambdas/fieldsets/create-deal-card-fieldset)- Adds new fieldsets that'll be applied to Deal cards at an organization level
* [__PUT /fieldsets/{id}__](/src/lambdas/fieldsets/modify-deal-card-fieldset) - Modifies existing fieldsets that'll be used for Deal cards
* [__DELETE /fieldsets/{id}__](/src/lambdas/fieldsets/modify-deal-card-fieldset) - Remove fieldsets that'll be applied to Deal cards at an organization level
* __GET /fieldsets__ - Retrieve the current fieldsets
* __POST /fieldsets/delete__ - Remove fieldsets that'll be applied to Deal cards at an organization level

### Deal Cards
* [__POST /deal-card__](/src/lambdas/deal-cards/create-deal-card) - Adds a new deal card.
* __PUT /dealcard/{id}__ - Modifies an existing deal card
* __GET /dealcard/{id}__ - Retrieve an existing deal card
* __DELETE /dealcard/{id}__ - Delete a deal card

### Board
* [__GET /board__](/src/lambdas/populate-deal-pipeline/) - Shows the kanban board of deals.
* [__GET /board/archive__](/src/lambdas/populate-deal-pipeline/) - Shows the kanban board of archived deals.  It calls the same lambda function, but the endpoint call will only show a different deal flow stage
