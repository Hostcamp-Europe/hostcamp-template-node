# Node.js app on Hostcamp

[![Deploy to Hostcamp](https://client.hostcamp.eu/deploy-button.svg)](https://client.hostcamp.eu/order/project?repo=Hostcamp-Europe/hostcamp-template-node)

A small [Hono](https://hono.dev) app that shows what a Hostcamp project gives you:

- **PORT**: the app listens where Hostcamp tells it.
- **Database**: with Postgres turned on, `DATABASE_URL` is set and the app counts visits.
- **File storage**: with storage turned on, `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID` and `S3_SECRET_ACCESS_KEY` are set; any S3 library works.
- **Scheduled jobs**: a job of kind *address* with path `/api/cron/cleanup` calls the app with `Authorization: Bearer $CRON_SECRET`.
- **Health check**: `/health`.

Run it locally: `npm install && npm run dev` (add `DATABASE_URL=postgres://…` to try the database).

**Deploy:** click the button above, or in the Hostcamp portal choose *New project* and enter `Hostcamp-Europe/hostcamp-template-node`. To keep your own copy, click *Use this template* on GitHub first and deploy that repository.
