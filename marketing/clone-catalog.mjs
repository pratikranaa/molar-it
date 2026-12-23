// Catalog IDs and tiers mirror ../clones-catalog.json in the Molar monorepo.
// Only the five services a customer can use are listed. The 23 recorded-response ones have no address a customer can reach (FLOW-docs-07).
// This snapshot keeps standalone marketing builds independent of the private repo.
export const cloneCatalog = [
  ['stripe','Stripe','stateful','Payments, customers, refunds, subscriptions, and signed webhook delivery.'],
  ['twilio','Twilio','stateful','SMS, verification codes, message records, and delivery callbacks.'],
  ['sendgrid','SendGrid / Email','stateful','Captured email for receipts, invitations, and verification links.'],
  ['auth','Auth','stateful','Test identities, credentials, sessions, and account access.'],
  ['s3','Amazon S3','stateful','Buckets, objects, presigned URLs, and access-denied responses.'],
].map(([id,name,tier,description])=>({id,name,tier,description}));
