const page = (entry) => ({
  ...entry,
  kind: entry.kind,
  visual: entry.visual,
  startHref: entry.startHref || (entry.preview ? "/contact" : "/verify"),
  docHref: entry.docHref || "https://docs.molar.it",
});

export const pages = [
  page({
    path: "/products/cartographer","seoTitle":"Cartographer: AI Agent to Map & Test Web Apps | Molar","seoDescription":"Cartographer is Molar’s browser agent. It explores an authorized web app, follows tasks like sign-up in a real browser, and returns a check you can rerun.",
    title: "Cartographer | Molar",
    description: "Map an authorized web app, follow a user task in a real browser, and inspect the steps and result.",
    headline: "Explore your app with a browser agent.",
    intro: "Give Cartographer an authorized app URL and a goal such as “sign up, enter the email code, and open the workspace.” It follows the route in a real browser, returns the reached pages and recorded actions, and gives you a check to review and rerun.",
    kind: "product", visual: "explore",
    highlights: [
      { title: "Start with a customer task", body: "Write “sign up, enter the email code, and open the workspace.” Cartographer follows the forms and redirects, then shows the page it reached." },
      { title: "Open the step that stopped", body: "Use the status, screenshot, and Trace link to see the last successful action and decide whether the app or its setup needs attention." },
      { title: "Choose where to run", body: "Start from the dashboard, CLI, or hosted MCP endpoint with the target and test account you control." },
    ],
    sections: [
  {
    "title": "Follow signup into the workspace",
    "body": "Give Cartographer the app URL, a test account, and a goal: “sign up, enter the email code, and open the workspace.” It follows the forms and redirects, then returns the final page and the actions it took.",
    "bullets": [
      "Describe the task in plain English",
      "Use a local or hosted browser",
      "Review each recorded step"
    ]
  },
  {
    "title": "Check a change from your terminal",
    "body": "After changing the login page, supply your local URL and say “the login form is visible.” Read the JSON status and captured screenshot, fix the app, then run the same check again.",
    "code": "molar verify \"the login form is visible\" \\\n  --url http://localhost:3000 --json",
    "codeLabel": "After installing and configuring Molar"
  },
  {
    "title": "Name what success looks like",
    "body": "“Test checkout” leaves room for interpretation. “Buy the Pro plan and check that the account shows Pro access” names the result. Include the receipt, role, or account state that a customer actually needs.",
    "bullets": [
      "Receipt number is visible",
      "Verification code opens the correct account",
      "Purchased features become available"
    ]
  },
  {
    "title": "Investigate the step that stopped",
    "body": "Use the recorded actions and screenshots to find the last successful step. For supported runs, the live view shows progress while the browser works. Keep the run reference with the bug report or next rerun.",
    "link": {
      "href": "/examples/autonomous-browser-check",
      "label": "Watch a recorded browser check"
    }
  },
  {
    "title": "Use the right account for the test",
    "body": "Supply a saved test profile or credential reference for the application. A member’s account can reveal permission problems that an administrator would miss. Saved sign-in state remains tied to the site it belongs to.",
    "bullets": [
      "Separate test accounts from customer accounts",
      "Choose the role your test needs",
      "Stop a run when you need to change the setup"
    ]
  }
],
    faqs: [
      { q: "What should I give Cartographer first?", a: "Give it an authorized URL and one concrete goal, such as reaching a dashboard after email verification or showing an order receipt after checkout." },
      { q: "Can I run against localhost?", a: "Yes. Local browser verification is a supported path; hosted runs use the target and credentials you configure." },
      { q: "What does a run return?", a: "A run reports completed, failed, or cancelled and can include task and Trace identifiers, screenshots, a live view link for supported workflows, and other artifacts captured during that run." },
      { q: "Can Cartographer use a logged-in test account?", a: "Use an authorized saved profile or credential reference for the application. Saved sign-in state stays tied to the website it belongs to." },
      { q: "Can I stop a browser run?", a: "Yes. Hosted runs expose cancellation, and the final status records whether the run completed, failed, or was cancelled." },
      { q: "Is generated Playwright code ready for CI?", a: "Generated Playwright export and clean replay are being tested in beta. Contact us before planning to publish generated tests to your repository or connect that flow to Guard." },
    ],
    cta: "Try a browser check",
    startHref: "/verify",
    ctaDescription: "Check a public page, name the visible result you expect, and review the returned status and screenshot."
  }),
  page({
    path: "/products/clones",guides:[["/blog/stripe-test-cards","Stripe test cards","Which card numbers decline, which ask for 3D Secure, and what the clone returns."],["/blog/test-twilio-sms-otp-flows","Test SMS one-time codes","Check a Twilio sign-in code from send to entry."],["/blog/email-workflow-testing-otp","Test email codes and links","Read the message your app sent and finish the flow with it."],["/blog/api-mocking-vs-service-clones","API mocks or service clones","When a stateful clone catches what a mock misses."]],"seoTitle":"Clones: Stateful Stripe, Twilio & Email Mocks | Molar","seoDescription":"Molar Clones are stateful stand-ins for Stripe, Twilio, email, sign-in and storage. Point your tests at a clone instead of the live vendor, then reset the data.",
    title: "Clones | Molar",
    description: "Test Stripe, Twilio, email, authentication, and storage with stateful service clones, virtual time, and resettable test data.",
    headline: "Test the services behind your app.",
    intro: "Point your test environment at a documented service clone instead of the live vendor. Your app makes its usual payment, message, sign-in, or upload request; you inspect the resulting record and reset it for the next run.",
    kind: "product", visual: "clones",
    highlights: [
      { title: "Connect the service your test needs", body: "Use the documented Stripe, Twilio, Email, Auth, or S3 endpoint for the path you are checking, then keep the app pointed at that test service." },
      { title: "Create the state you need", body: "Choose a decline, expiry, renewal, or delayed delivery where the clone supports it, then run the browser task against that starting state." },
      { title: "Read what your app changed", body: "Inspect the payment, message, account, file, or webhook record after the browser step, then restore the starting state before rerunning." },
    ],
    sections: [
  {
    "title": "Test what happens after the payment",
    "body": "Create a customer and payment, let the app handle the callback, and check whether the account shows the paid plan. Advance the subscription clock to produce the next billing event, then inspect the updated record.",
    "bullets": [
      "Payment and subscription records",
      "Callbacks and supported signatures",
      "Virtual time for renewals and expiry"
    ]
  },
  {
    "title": "Choose the services your app uses",
    "body": "The core catalog covers Stripe, Twilio, Email, Auth, and S3. Each clone lists its supported operations and state changes. Open the catalog, choose the service behind your feature, and configure its endpoint.",
    "link": {
      "href": "/docs/clones",
      "label": "Browse the service catalog"
    }
  },
  {
    "title": "Connect your app to the test service",
    "body": "Start the required clone and point the development or CI environment at its endpoint. Keep production credentials out of that environment; the app sends its usual requests and the test reads the records it creates.",
    "bullets": [
      "Choose the APIs your app calls",
      "Configure the test endpoint and credentials",
      "Check the resulting payment, message, or file record"
    ]
  },
  {
    "title": "Reproduce a decline, delay, or expiry",
    "body": "Set up a supported failure state before the browser test. A declined payment should show a retry; an expired verification code should leave the account signed out. Use the virtual clock to reach time-based states immediately.",
    "bullets": [
      "Payment declines and retries",
      "Subscription renewals",
      "Message delivery and code expiry"
    ]
  },
  {
    "title": "Reset the data before the next test",
    "body": "Save a JSON snapshot before the test, change the service state during the run, and restore it before the next attempt. Restoring the starting state keeps a previous purchase from affecting the next test.",
    "bullets": [
      "Snapshot and restore",
      "Separate state for each run",
      "Repeatable local and CI tests"
    ]
  }
],
    faqs: [
      { q: "What are the five core Clones?", a: "The catalog includes Stripe, Twilio, Email, Auth, and S3 service clones for payment, messaging, email, identity, and object-storage paths." },
      { q: "Can Clones charge a real card or send a real message?", a: "No. Clone traffic stays in isolated test services." },
      { q: "Which Stripe behavior is covered?", a: "The current Stripe clone covers payment methods, declines, 3DS-required states, PaymentIntents, subscriptions, invoices, checkout sessions, disputes, refunds, and related webhooks." },
      { q: "Can I test time-based behavior?", a: "Yes. The virtual clock supports flows such as trial expiry, delayed delivery, renewals, and expired verification codes where the relevant clone implements that behavior." },
      { q: "How do snapshots help a test?", a: "Take a JSON snapshot before the journey, mutate the service state during the run, then restore it before another attempt so IDs and starting conditions are deterministic." },
      { q: "How much vendor coverage do I get?", a: "Each clone covers specific APIs and state transitions. Check the catalog or contact us before relying on a provider behavior outside the documented paths." },
    ],
    cta: "Choose your test services",
    startHref: "/docs/clones",
    ctaDescription: "Browse the supported APIs, choose the service behind your journey, and configure its test endpoint."
  }),
  page({
    path: "/products/guard","seoTitle":"Guard: Browser Checks Before Merge & After Release | Molar","seoDescription":"Molar Guard runs your sign-up, checkout and account checks on pull requests, preview deployments and a schedule, and shows the step that failed.",
    title: "Guard | Molar",
    description: "Run selected browser checks before merge and after release, with the failed assertion ready for review.",
    headline: "Catch broken flows before release.",
    intro: "Choose the signup, checkout, or account-access check that should protect a release. Guard runs it against the configured preview or live URL, returns the assertion status and captured steps, and tells reviewers what to inspect next.",
    kind: "product", visual: "guard",
    highlights: [
  {
    "title": "Check a pull request",
    "body": "Run `molar run checkout --ci --json` in the release pipeline. The command returns a machine-readable status for the configured checkout scenario."
  },
  {
    "title": "Find the failed check",
    "body": "Open the failed assertion, target environment, and nearby browser step to see what changed and whether the app or setup needs a fix."
  },
  {
    "title": "Check after deployment",
    "body": "Schedule a configured login, checkout, or account task for an authorized environment, then review the next returned status."
  }
],
    sections: [
  {
    "title": "Check the browser and the service together",
    "body": "A checkout test should confirm more than a successful button click. Configure it to check the payment callback and order state, then use supported Clones to keep payment and messaging traffic in the test environment.",
    "bullets": [
      "Configured browser scenarios",
      "GitHub pull request checks",
      "Screenshots and failure details"
    ]
  },
  {
    "title": "Run a configured scenario in CI",
    "body": "After configuring the checkout scenario and target, run it in CI. The returned status distinguishes a completed check from a failure or a run blocked by missing access or setup.",
    "code": "molar run checkout --ci --json",
    "codeLabel": "Run an existing checkout scenario"
  },
  {
    "title": "Give reviewers the failed step",
    "body": "Keep the scenario and target with the result so reviewers know which version was tested. Open the screenshot or Trace record, fix the app, and rerun the check.",
    "link": {
      "href": "/products/trace",
      "label": "See how to investigate a failure"
    }
  },
  {
    "title": "Choose what blocks a merge",
    "body": "Connect the repository and choose which checks are required. Start with signup, payment, or account access, then decide how reviewers handle a failed or setup-blocked run.",
    "bullets": [
      "Choose the required scenarios",
      "Use the correct preview or staging URL",
      "Review failures before merging"
    ]
  },
  {
    "title": "Keep checking after release",
    "body": "A passing preview cannot tell you whether login will break tomorrow. Scheduled checks revisit an authorized live URL; during beta, confirm the schedule, accounts, and services your environment needs.",
    "bullets": [
      "Login and protected pages",
      "Payment callbacks and receipts",
      "Invitations and verification email"
    ]
  }
],
    faqs: [
      { q: "What does Guard run?", a: "Guard runs configured scenarios in CI or on a schedule, including browser journeys that use supported Clones for payment, identity, email, SMS, or storage behavior." },
      { q: "Does Guard block every merge automatically?", a: "It can be wired as a required check once your repository connection and scenario policy are set up; it does not create a policy for every repository by default." },
      { q: "Can Guard monitor production?", a: "Guard supports scheduled checks for authorized live URLs. Availability depends on the environment and current beta workflow." },
      { q: "What does a failed check show?", a: "The result keeps the scenario and run identity with the failing assertion and available Trace, screenshot, and artifact references for investigation." },
      { q: "Does Guard replace my Playwright tests?", a: "No. Guard can run supported Playwright-based checks alongside your existing suite. Cartographer-generated export and clean replay are being tested in beta." },
      { q: "Can Guard repair a failure?", a: "Mender is a separate preview workflow that prepares a proposed repair for review. It does not apply an unapproved change automatically." },
    ],
    cta: "Set up a Guard check",
    startHref: "/contact",
    ctaDescription: "Bring the check you want before merge or after deployment. We’ll confirm repository setup and beta availability."
  }),
  page({
    path: "/products/trace","seoTitle":"Trace: Debug Failed Browser Tests Step by Step | Molar","seoDescription":"Molar Trace shows the browser action, page, request and service details of one run in order, so you can find the last good step and the cause of a failed test.",
    title: "Trace | Molar",
    description: "Inspect the browser step, request, and captured result around a failed test.",
    headline: "See where your browser test failed.",
    intro: "Trace puts the browser action, page, request, and available service details from one run in sequence. Find the last successful step, inspect the next response, and hand an engineer a focused starting point for the fix.",
    kind: "product", visual: "trace",
    highlights: [
  {
    "title": "See the steps in order",
    "body": "Follow the recorded actions in order and open the captured page at the step where the expected result changed."
  },
  {
    "title": "Keep run data private",
    "body": "Authenticated access and expiring references control who can open captured screenshots and run files."
  },
  {
    "title": "Let your coding agent investigate",
    "body": "Use MCP tools to retrieve the failed step and nearby details, then give your coding agent only the run context it needs."
  }
],
    sections: [
  {
    "title": "Start with the action that failed",
    "body": "Did the browser submit the form, load the next page, or show the receipt? Read the steps in order, then open the screenshot closest to the failed assertion.",
    "bullets": [
      "Browser actions and timestamps",
      "Captured screenshots",
      "The check and its result"
    ]
  },
  {
    "title": "Understand why the run stopped",
    "body": "A failed assertion and a missing login need different fixes. Check the status first: inspect the app when the expected state was missed, or fix access and inputs when setup blocked the task.",
    "bullets": [
      "Completed, failed, and blocked states",
      "The last recorded browser step",
      "Available network and console context"
    ]
  },
  {
    "title": "Follow the failed request",
    "body": "When network or console details were captured, compare them with the browser action. A payment followed by a failed callback needs a different fix from a card decline; use the response to narrow the next check.",
    "bullets": [
      "Inspect captured request and response details",
      "Read related console errors",
      "Check service records when available"
    ]
  },
  {
    "title": "Send an agent the relevant steps",
    "body": "An authorized MCP client can list traces and request a focused part of a run. Give your coding agent the failed assertion and nearby actions, then let it inspect the relevant request or screenshot.",
    "link": {
      "href": "/platform/developer-tools",
      "label": "Connect a coding agent"
    }
  },
  {
    "title": "Review a recording before rerunning",
    "body": "Open the captured screenshot or video to see what the browser did. Playback shows the original run; rerunning executes the task again. Available files and replay options depend on the workflow.",
    "link": {
      "href": "/examples/autonomous-browser-check",
      "label": "Inspect a recorded test and its result"
    }
  }
],
    faqs: [
  {
    "q": "What does Trace capture?",
    "a": "Depending on the workflow, a run can include browser actions, screenshots, video, trace events, and network or console details. Only data captured by that run is available for inspection."
  },
  {
    "q": "Can I watch a real example?",
    "a": "Yes. The recorded browser-check example shows an agent adding an element, checking that it appeared, removing it, and checking that it is gone. The page includes the recording and result file."
  },
  {
    "q": "Can my coding agent read a trace?",
    "a": "Yes. Authorized MCP clients can list traces and retrieve the relevant steps and captured details."
  },
  {
    "q": "Who can see captured data?",
    "a": "Trace uses authenticated access and signed or expiring references. Browser pages, requests, and logs can contain sensitive data, so use test accounts and review what you share."
  },
  {
    "q": "Can I compare two runs?",
    "a": "Supported Trace tools and views can compare the information captured in two runs. A comparison needs the relevant files or events from both runs."
  },
  {
    "q": "Does a recording rerun the test?",
    "a": "No. Playback shows the original browser actions. Rerunning starts another execution; replay options depend on the workflow. Generated Playwright export and clean replay are still being tested in beta."
  }
],
    cta: "Inspect a recorded browser test",
    startHref: "/examples/autonomous-browser-check",
    ctaDescription: "Watch the four browser steps and open the result file to see what Molar checked."
  }),
  page({
    path: "/products/mender","seoTitle":"Mender: Reviewable Fixes for Failed Checks (Preview) | Molar","seoDescription":"Mender, in preview, takes a reproducible Guard failure and its Trace, prepares a proposed change for review, and waits for a person to approve it.",
    title: "Mender | Molar",
    description: "Review a proposed repair beside the failed browser check that prompted it.",
    headline: "Turn a failure into a proposed fix.",
    intro: "Give Mender a reproducible Guard failure and its Trace. It gathers the relevant run and repository context, prepares a proposed change for review, and waits for a person to approve the next step. Mender remains a preview capability.",
    kind: "product", visual: "repair",
    highlights: [
      { title: "Bring the failed check", body: "Start with the Guard run, Trace, and scenario that show the failure you can reproduce." },
      { title: "Inspect the proposed edit", body: "Review the suggested change beside the failed assertion and repository context before deciding what to do." },
      { title: "Choose the next step", body: "Approve a reviewable change or keep investigating. Mender does not apply or merge an unapproved repair." },
    ],
    sections: [
      { title: "Use the failed test to prepare a fix", body: "Start with a failing Guard run and its Trace. Mender brings the assertion, browser step, and relevant repository context together so an engineer can review a candidate patch.", bullets: ["Guard and Trace links", "Failed assertion and proposed edit", "Repository context"] },
      { title: "Review the proposed change", body: "Compare the suggested edit with the failure it addresses and the checks available around it. Decide whether to open or continue a draft change.", bullets: ["Candidate patch", "Source and run links", "Human approval"] },
      { title: "Preview access", body: "Mender is a preview capability under active development. Repair coverage, repository support, and availability vary by workflow.", bullets: ["Preview workflow", "No automatic merge", "Team approval required"] },
    ],
    faqs: [
      { q: "How does Mender handle a failing test?", a: "Mender proposes and records a repair workflow; changes and publication wait for your approval." },
      { q: "What does Mender need?", a: "It needs an authorized run and the relevant repository or source context from a connected integration." },
      { q: "Is Mender generally available?", a: "It is a preview capability under active development, so availability and repair coverage vary." },
    ],
    cta: "Try the repair preview",
    startHref: "/contact",
    ctaDescription: "Create a free workspace, then talk to us to turn on Mender for a failing check."
  }),
  page({
    path: "/solutions/integration-testing","seoTitle":"Integration Testing for Payments, Email & Sign-In | Molar","seoDescription":"Run the browser journey through your app and its supported test services, then check the payment, message, callback and account records it produces.",
    title: "Integration testing for real product journeys | Molar",
    description: "Exercise payment, identity, messaging, and webhook behavior with resettable test services.",
    headline: "Test the services your app depends on.",
    intro: "A customer signs up, receives a code, pays, and opens an account. Connect the app to supported test services, run that browser journey, and check the payment, message, callback, and account records it produces.",
    kind: "solution", visual: "clones",
    highlights: [
      { title: "Connect a controlled payment path", body: "Exercise supported success, decline, 3DS, subscription, refund, dispute, and callback states with isolated test data." },
      { title: "Read the code your app receives", body: "Create a test identity, read the delivered OTP or magic link, and continue without using a personal inbox." },
      { title: "Inspect the callback result", body: "Advance the supported clock, trigger an event, and inspect the retry or resulting account state before the next run." },
    ],
    sections: [
      { title: "Run the services together", body: "Point the app at the Stripe, Twilio, Email, Auth, and S3 clones it needs. Save a snapshot, run the browser journey, and inspect the records returned by each service.", bullets: ["Five core service clones", "Documented service APIs", "Repeatable snapshots and callbacks"] },
      { title: "Make callbacks part of the check", body: "After checkout or signup, check the webhook, email, OTP, or storage change that moves the product forward. The final browser page alone cannot confirm that handoff.", bullets: ["Payment and receipt state", "OTP and magic-link delivery", "Webhook retries and signatures"] },
      { title: "Keep a small vendor-sandbox check", body: "Use Clones for supported integration paths. If a vendor-specific behavior is outside the catalog, run a separate authorized contract check and label that dependency clearly.", bullets: ["Clone-backed CI", "Explicit live contract checks", "No hidden vendor side effects"] },
    ],
    faqs: [
      { q: "Is this just HTTP mocking?", a: "No. A clone remembers what your test created: records, clocks, retries and signed webhooks, so one step can depend on the last. The docs list the operations each clone supports." },
      { q: "Which services are included in the core catalog?", a: "Stripe, Twilio, Email, Auth, and S3 are the five core clone services." },
      { q: "How are live side effects protected?", a: "Clone workflows use isolated test services, keeping test payments, messages, and callbacks away from live vendor traffic." },
    ],
    cta: "Test your app’s integrations",
    startHref: "/products/clones"
  }),
  page({
    path: "/solutions/startups","seoTitle":"QA for Startups: Keep Signup & Checkout Working | Molar","seoDescription":"Check signup, checkout and account access in a real browser on every change, with a screenshot and pass or fail for each step, while a small team ships.",
    title: "QA for startups shipping quickly | Molar",
    description: "Keep signup, checkout, and account access checked while a small team ships.",
    headline: "Keep signup and checkout working as you ship.",
    intro: "Start with the tasks you cannot afford to break: a new user signs up, a customer pays, and the app grants access. Molar runs those checks in a real browser and saves the screenshot and pass or fail for each step.",
    kind: "solution", visual: "guard",
    highlights: [
      { title: "Describe the expected result", body: "Write what the customer should see, run it in a browser, and keep the scenario file in your repository." },
      { title: "Use resettable service state", body: "Point integration paths at supported Clones when live side effects make repeated CI difficult, then restore state before the next run." },
      { title: "Run it on every pull request", body: "Add the scenario to Guard so it runs on pull requests, or on a schedule against your live site for checks that don’t pay or delete." },
    ],
    sections: [
      { title: "Start with signup and checkout", body: "Pick one activation path and one revenue path. Check that email verification reaches the workspace and payment confirmation grants the expected access.", bullets: ["Signup and OTP", "Checkout and receipt", "Webhook-driven state changes"] },
      { title: "Start small", body: "Start with one URL, one test account and one expected result. Run it on your machine or as a hosted run.", bullets: ["Authorized URL", "Test identity", "Expected result"] },
      { title: "Add the failure branch next", body: "Once the first test passes, add the branch that matters most: a declined payment, expired OTP, delayed callback, or missing receipt.", bullets: ["One happy path", "One failure branch", "A result for each run"] },
    ],
    faqs: [
      { q: "Who uses Molar?", a: "Molar is in a free beta, built for small teams that ship web apps without a QA team, and for developers whose coding agents need to test their changes." },
      { q: "Can a startup run Molar locally?", a: "Yes. Runs against localhost use a browser on your own machine, and clones can run locally too." },
      { q: "How does startup access work?", a: "Create a free workspace. Molar is free during the beta, with up to 25 hosted runs a day per organization. We can help you set up your first test on a call." },
    ],
    cta: "Start with one browser check",
    startHref: "/verify"
  }),
  page({
    path: "/solutions/web-app-testing","seoTitle":"AI Web App Testing in a Real Browser | Molar","seoDescription":"Give Molar the result you expect. Its browser agent follows the steps in a real browser and checks the callback, redirect, code or receipt behind it.",
    title: "Web app testing | Molar",
    description: "Verify the browser journeys that connect your UI to application and service behavior.",
    headline: "Test the path your users actually take.",
    intro: "A web app can look healthy while a callback, redirect, verification code, or receipt path is broken. Give Molar a concrete expected result; it follows the browser steps and checks the service change behind it.",
    kind: "solution", visual: "explore",
    highlights: [
      { title: "Start with a URL and result", body: "Use a live or local URL you can access and say “the receipt number is visible” or “onboarding reaches the workspace.”" },
      { title: "Let the browser follow the task", body: "Molar reads each page before acting, then checks what changed after the click, form, redirect, or code entry." },
      { title: "Keep the run record", body: "A run can retain its status, screenshots, Trace identifier, and captured files for the next investigation." },
    ],
    sections: [
      { title: "Test signup, checkout, and the service handoff", body: "Focus on a journey where your UI, backend, and third party must agree: accept an OTP, complete payment, receive the callback, and show the receipt. One page screenshot cannot establish that chain.", bullets: ["Browser assertions", "Sign-in and email codes", "Payment and webhook transitions"] },
      { title: "Choose local or hosted execution", body: "Use the CLI for local verification or a configured hosted run. Start with an authorized URL and explicit credentials so another engineer can repeat the check.", bullets: ["Localhost development", "Authorized hosted targets", "Explicit credentials"] },
      { title: "Keep a result someone can inspect", body: "A run can retain status, screenshots, a Trace identifier, and captured files. Use them to answer which step changed and what the app showed at that moment.", bullets: ["Run status", "Screenshots and Trace", "Captured files"] },
    ],
    faqs: [
      { q: "Can I assert a business outcome?", a: "Yes. The verify command accepts a natural language assertion, such as an order confirmation number being shown, against a URL or prior task." },
      { q: "Does Molar replace Playwright?", a: "Keep using your Playwright tests. Molar checks run alongside them, and Cartographer can export what it explored as plain Playwright tests." },
      { q: "Can I test a signed-in page?", a: "Yes. Save a test account as a saved login. Molar types it only on your project’s own hosts." },
    ],
    cta: "Check your web app",
    startHref: "/verify"
  }),
  page({
    path: "/security","seoTitle":"Security: Controls, Data Handling & Limits | Molar","seoDescription":"The security controls Molar runs today, including hosting, encryption, access and retention, and the ones it does not have yet. Molar is a beta.",
    title: "Security | Molar",
    description: "The security controls Molar runs today: where runs can go, what the AI model sees, encryption, access controls, backups and retention. What we have not done yet.",
    headline: "How Molar protects your data.",
    intro: "This page lists the security controls Molar runs today and the ones it doesn’t have yet. Molar is a beta. We do not hold SOC 2 or ISO 27001 certification, and no independent penetration test has been done yet.",
    kind: "resource", visual: "dataflow",
    highlights: [
      { title: "Encrypted in transit", body: "Traffic to molar.it, app.molar.it and api.molar.it uses TLS. The app and API send HSTS headers so browsers only connect over HTTPS." },
      { title: "Separated by organization", body: "Each organization’s data is isolated at the database level, and every API request is checked against the organization in your signed session." },
      { title: "Saved logins encrypted", body: "Saved logins and saved browser sessions are encrypted at rest. The API never returns a saved secret: you can rotate or delete it, not read it back." },
    ],
    sections: [
      { title: "Hosted browsers run in isolation", body: "Each hosted browser runs in an isolated, locked-down environment with resource limits. Every request it makes, including each redirect, is checked, and private and internal network addresses are blocked. Hosted runs can’t reach your internal network; to test localhost or a private app, run the Molar CLI with local execution.", bullets: ["Isolated browser", "Private addresses blocked", "Every redirect checked"] },
      { title: "Runs stay on your hosts", body: "A run opens pages only on your project’s base URL and the hosts you add to its allowed hosts. Pages can still load images, scripts and other files from public hosts. Saved logins and protected values are typed only on those same hosts, and API keys can’t create saved logins. Standard hosted runs use `52.140.93.245`. When a run falls back to a different browser, its traffic exits through Cloudflare WARP and can use a different IP address.", bullets: ["Pages open only on project hosts", "Saved logins typed only there", "Fallback traffic uses Cloudflare WARP"] },
      { title: "What the AI model sees", body: "For each browser step, Molar sends your goal, the page content and a screenshot to its AI model provider to choose the next action. When Mender is on, it also sends the relevant repository code to draft a fix. The provider is listed on our subprocessors page. The provider doesn’t store prompts or screenshots, and neither we nor the provider train AI models on your content." },
      { title: "The agent acts like a person", body: "The agent clicks, types and submits forms the way a person would. It does not pause for confirmation before a purchase or a delete in the browser. Point runs at test accounts, Stripe test mode or the Stripe clone, never at an account that can move real money." },
      { title: "Access controls", body: "Multi-factor sign-in is optional for each user, with an authenticator app or a passkey. Organizations can’t require it yet, and SSO (SAML) isn’t available yet. If you have multi-factor sign-in on, saving or rotating a saved login, regenerating recovery codes and exporting the audit log ask for a fresh check from the last 4 hours. Owners and admins can read the audit log: sign-ups, invitations, role changes, member removals, API token creation and revocation, settings changes and MCP tool calls. Tool arguments are stored as a hash, never their values." },
      { title: "Backups and retention", body: "We take a weekly encrypted snapshot of our database disk. Deleted data can remain in a snapshot until that snapshot is removed. Run artifacts (screenshots, videos, HAR files and Playwright traces) are set to be deleted after 5 days, and run records (goal, status and step summary) after 90 days. Automatic deletion is still rolling out during the beta, so they can be kept longer; email pratik@molar.it to delete them sooner. Exported Playwright tests stay in your account. Product data is stored in India." },
      { title: "Product analytics", body: "We record how the dashboard is used, including session recordings of layout, clicks and navigation. Recordings mask all text and every input value and block images and video, so run goals, step descriptions and run media are never recorded. Our servers send analytics the hostname of the site each run tested, never page content, screenshots, credentials or test inputs. The subprocessors page lists every provider that processes personal data.", link: { href: "/subprocessors", label: "See our subprocessors" } },
      { title: "What we have not done yet", body: "Molar has no SOC 2, ISO 27001 or other third-party certification. An independent penetration test is planned and has not been done. SSO and organization-wide multi-factor enforcement aren’t available yet. We will update this page when any of these change." },
      { title: "Report a vulnerability", body: "Email pratik@molar.it with the subject Security, the steps to reproduce and the impact you saw. We acknowledge reports within one business day. For abuse reports, email the same address with the subject Abuse. If a confirmed breach affects your data, we tell you within 72 hours. Please give us time to fix the issue before you disclose it, and do not access other customers’ data or disrupt the service while testing. Our `/.well-known/security.txt` lists the same contact.", link: { href: "mailto:pratik@molar.it?subject=Security", label: "Report a vulnerability" } },
    ],
    faqs: [
      { q: "Do you have SOC 2 or ISO 27001?", a: "No. Molar is a beta and holds no third-party certification yet. We can answer security questionnaires on request." },
      { q: "Where is my data stored?", a: "Product data is stored in India. AI model requests may be processed in other regions. Account email, test-inbox messages and product analytics are processed in the United States. The subprocessors page lists each provider and where it processes data." },
      { q: "Can a hosted run reach my internal network?", a: "No. Hosted browsers block private and internal addresses. To test localhost or a private app, run the Molar CLI with local execution." },
      { q: "Which IP address do hosted runs come from?", a: "Standard hosted runs use 52.140.93.245. A fallback browser exits through Cloudflare WARP and can use a different IP address." },
      { q: "How long do you keep screenshots and recordings?", a: "Run artifacts may remain longer than 5 days during the beta. Run records may remain longer than 90 days during the beta; contact pratik@molar.it to request deletion. Exported Playwright tests stay in your account." },
    ],
    cta: "Ask a security question",
    ctaDescription: "Email pratik@molar.it for security questions or other help, and put Security in the subject of a security question. We respond within one business day.",
    startHref: "mailto:pratik@molar.it?subject=Security"
  }),
  page({
    path: "/company",
    title: "Company | Molar",
    description: "Molar helps teams check the service handoffs that decide whether a web app works.",
    headline: "Test the handoffs customers depend on.",
    intro: "Molar is built for teams connecting web apps to payment, identity, and email services. Check that payment grants access, a code completes sign-in, or an invitation adds the right member.",
    kind: "resource", visual: "terminal",
    highlights: [
      { title: "Start with the customer task", body: "We organize QA around what a user is trying to complete and the services that must cooperate along the way." },
      { title: "Leave a useful run record", body: "A run names the goal, records the path, and keeps the assertion with its status so another person or agent can choose the next inspection." },
      { title: "Give agents bounded access", body: "Coding agents use configured targets and credentials, approval gates for sensitive actions, and structured output that points to the next step." },
    ],
    sections: [
      { title: "Where we focus", body: "The platform brings Cartographer, Clones, Guard, Trace, and the developing Mender workflow together for software whose journeys cross several services.", bullets: ["Browser journey verification", "Stateful third party test doubles", "Release checks and diagnosis"] },
      { title: "A connected product needs connected checks", body: "Molar brings browser verification, stateful service clones, release checks, Trace investigation, and agent workflows together for teams shipping web software. Product access is rolling out in beta." },
    ],
    faqs: [
      { q: "Who is Molar for?", a: "Engineering and platform teams building web applications with consequential payment, identity, messaging, storage, or webhook flows." },
      { q: "Where is Molar based?", a: "Molar Labs is based in Bengaluru, India." },
      { q: "How do I get access?", a: "Create a free account at app.molar.it. Signup is open during the beta." },
    ],
    cta: "Meet the platform",
    startHref: "/products/cartographer"
  }),
  page({
    path: "/resources","seoTitle":"Guides for Testing Web Apps, Integrations & Agents | Molar","seoDescription":"Practical guides for running browser checks, connecting test services and giving coding agents a result they can read.",
    title: "Resources | Molar",
    description: "Practical guides for checking web apps, connected services, and agent-built software.",
    headline: "Set up, test, and debug with Molar.",
    intro: "Find the guide for your next task: run a browser check, connect a test service, or give a coding agent a result it can read.",
    kind: "resource", visual: "explore",
    highlights: [
      { title: "Run your first check", body: "Follow the setup, authorize a target, and run one concrete browser claim from the terminal." },
      { title: "Connect the service behind it", body: "Clone references show how to control payment, email, auth, SMS, and storage behavior in a test." },
      { title: "Give an agent readable output", body: "MCP and JSON references show how an agent can discover a tool, wait for the result, and open the cited run files." },
    ],
    sections: [
      { title: "Suggested reading path", body: "Install the CLI and check a page. Add the relevant clone for payment, email, or storage. Then read the Guard guide to put the scenario in CI.", bullets: ["Quickstart and CLI", "Clone catalog and examples", "MCP auth and tools"] },
      { title: "Match the guide to the job", body: "Open the payment guide for checkout, identity guide for sign-in, or MCP reference for a coding agent. Each link takes you to the next setup step." },
    ],
    faqs: [
      { q: "Where is the public documentation?", a: "Open Documentation from the Resources menu for setup instructions and the current CLI, API, and MCP reference." },
      { q: "What is the smallest useful example?", a: "Verify one concrete browser claim against localhost, or run one scenario backed by the relevant service clone." },
      { q: "How much does Molar cost?", a: "Molar is free during the beta, with up to 25 hosted runs a day per organization and no card. The pricing page lists every limit." },
    ],
    cta: "Open the documentation",
    startHref: "https://docs.molar.it"
  }),
];

const extraPages = [
  {path:"/solutions/checkout-testing",guides:[["/blog/stripe-test-cards","Stripe test cards","Card numbers for success, declines and 3D Secure, and what to check after each."],["/blog/test-stripe-without-real-cards","Test Stripe checkout before going live","Run one checkout from payment to access in test mode."],["/blog/testing-delayed-payment-webhooks-and-account-access","Delayed and repeated webhooks","Test late, duplicate and unsigned Stripe events, and the access they grant."]],"seoTitle":"Checkout Testing: Payments, Webhooks & Receipts | Molar","seoDescription":"Follow the browser from cart to payment, then check the callback, order state and receipt your customer sees, using test payments.",title:"Checkout testing | Molar",description:"Check payment, callback, order, and receipt behavior in one browser journey.",headline:"Check every step of checkout.",intro:"Give Molar a checkout goal such as “buy the Pro plan and verify the receipt.” Follow the browser from cart to payment, then check the callback, order state, and receipt your customer sees.",kind:"solution",visual:"checkout",highlights:[{title:"Choose a payment state",body:"Exercise supported success, declines, refunds, and other payment states with isolated test data."},{title:"Check the callback",body:"Confirm that your app receives the payment event and updates the order after the browser step."},{title:"No live keys needed",body:"Molar never needs your live Stripe secret key. Point your app at the Stripe clone instead of Stripe test mode: you control every payment state and webhook and reset it between runs. During the beta, the clone is sent on request: email pratik@molar.it. The agent doesn’t pause before a purchase, so never run checkout tests against an account that can move real money."}],sections:[{title:"From checkout to confirmation",body:"Run the browser steps against the available test services, then inspect the returned payment, callback, order, and receipt results.",bullets:["Cart and plan selection","Payment and webhook handling","Receipt and order assertions"],visual:"checkout"},{title:"Cover unhappy paths",body:"Check declined payment, delayed callbacks, and stale receipt links with controlled service state instead of live charges.",bullets:["Declines and retries","Subscriptions and invoices","Test inbox verification"],visual:"trace",link:{href:"/blog/testing-delayed-payment-webhooks-and-account-access",label:"Payment succeeded, but the account is still locked"}}],faqs:[{q:"Can this use live payment credentials?",a:"You don’t need them, and nothing stops a run from using them, so keep live keys out of the environment you test. Molar tests your app in a browser; your app talks to Stripe. Point your app at the Stripe clone, or at Stripe test mode, so no real card is charged."},{q:"Does Molar test the Stripe dashboard?",a:"No. Molar tests your app’s checkout and checks the payment, callback and receipt records it creates."},{q:"What does a run return?",a:"A run can include status, screenshots, Trace identifiers, and files captured during that run."}],cta:"Test a checkout journey",startHref:"/products/clones"},
  {path:"/solutions/authentication-testing","seoTitle":"Authentication Testing: Signup, OAuth & Email Codes | Molar","seoDescription":"Check signup, OAuth, OTP codes, sessions, invites and protected routes in a real browser, and see where access was granted or the setup stopped.",title:"Authentication testing | Molar",description:"Check signup, OAuth, OTP, sessions, invites, and protected application routes.",headline:"Check sign-in from signup to workspace.",intro:"Give Molar a goal such as “create an account, enter the email code, and open the workspace.” It follows the forms and redirects, then reports where access was granted or the setup stopped.",kind:"solution",visual:"identity",highlights:[{title:"Follow real browser steps",body:"Run forms, redirects, codes, and protected pages in the order a customer uses them."},{title:"Create test identities",body:"Use separate identities for each role so permissions and invitations are checked against the right account."},{title:"Name the failure path",body:"Check expired codes, denied access, sign-out, and invitation cases with a result you can inspect."}],sections:[{title:"Signup, verify, continue",body:"Run “create an account, enter the email code, and open the workspace.” The returned status identifies the page or access step where the journey stopped.",bullets:["Signup and email verification","OAuth redirects","Invites and workspace roles"],visual:"identity"},{title:"Sessions need checks too",body:"Check refresh, reload, sign-out, and access to a route that should remain protected after the first login.",bullets:["Session persistence","Expired credentials","Protected routes"],visual:"guard"}],faqs:[{q:"Can I test sign-in with Google or GitHub?",a:"It works when the provider’s sign-in host is in your project’s allowed hosts, but many providers block automated sign-in. Test your app’s own email sign-in where you can."},{q:"How are OTP messages handled?",a:"Supported email and SMS clones provide controlled messages and codes."},{q:"Can I keep existing auth tests?",a:"Yes. Keep your Playwright tests; Molar checks run alongside them."}],cta:"Verify an auth journey",startHref:"/products/cartographer"},
  {path:"/solutions/team-workflows","seoTitle":"Test Team Invitations & Role Permissions | Molar","seoDescription":"Test an invitation across two browsers: the admin screen, the email, the membership state and the permissions the new member receives.",title:"Team workflows | Molar",description:"Check invitations, membership state, and role permissions across two test accounts.",headline:"Test the work that takes two people.",intro:"An admin sends an invitation. A teammate accepts it. Test both browsers, including the email, membership state, and permissions the new member receives.",kind:"solution",visual:"collaboration",highlights:[
  {
    "title": "Use two test accounts",
    "body": "Keep the admin and invited member in separate browser sessions, each with its own permissions."
  },
  {
    "title": "Follow the invitation email",
    "body": "Check that the right link reaches the intended test inbox and opens the member’s account."
  },
  {
    "title": "Check the access granted",
    "body": "Confirm the new member can open the project and cannot change settings reserved for an owner."
  }
],sections:[{title:"Follow the invitation into the app",body:"Use independent test identities for the sender and recipient. Check that the right link reaches the intended inbox, the invitation can be accepted, and the app records the new membership.",bullets:["Correct recipient","Invitation link received","Membership recorded"],visual:"collaboration"},{title:"Check what each role can do",body:"Joining the workspace is only the start. Check the pages and actions available to owners, members, and invited users, including access they should not have.",bullets:["Owner billing controls","Member project access","Pending invitation restrictions"],visual:"guard"}],faqs:[{q:"Is Molar only for QA specialists?",a:"Developers, QA, platform teams, and coding agents can use the same workflow."},{q:"Can we control who sees a run?",a:"Access follows your workspace permissions and authenticated project access."},{q:"Can a teammate rerun my flow?",a:"Yes, if they have access to the project and its saved logins."}],cta:"Watch both sides of an invitation",startHref:"/examples/team-invitation"},
  {path:"/solutions/preview-deployments","seoTitle":"Test Preview Deployments Before Merge | Molar","seoDescription":"Run critical browser journeys against a Vercel or other preview deployment on every pull request, so a change is checked before it reaches production.",title:"Preview deployment testing | Molar",description:"Run critical browser journeys against a preview deployment before a change reaches production.",headline:"Know what a change did before it ships.",intro:"Install the Molar GitHub App and pick the scenarios that protect a change. When a pull request gets a Vercel preview deployment, Guard finds its URL, waits until it responds and runs those scenarios against it. With other hosts, pass the preview URL to the GitHub Action.",kind:"solution",visual:"preview",highlights:[{title:"Check the changed app",body:"Run selected journeys against the environment created for a pull request."},{title:"Open the changed step",body:"Use the status, screenshot, and Trace link to see where the preview diverged."},{title:"Attach the result to review",body:"Give reviewers the scenario status and available run files alongside the code change."}],sections:[{title:"A preview test in practice",body:"A pull request changes checkout. The run opens the preview, selects the plan, verifies the callback, and reports the order state.",bullets:["Preview URL","Critical path scenario","Order and callback result"],visual:"preview"},{title:"Gate the paths that changed",body:"Choose the journeys where a regression matters most, then add signup, checkout, or invitation coverage as the team learns. Guard also plans and runs up to three browser tests from the pull request’s changes when a public preview URL is available.",bullets:["Signup and login","Checkout and payment","Invites and webhooks"],visual:"guard",link:{href:"https://docs.molar.it/docs/guard/pr-gating/#pr-exploration",label:"How PR exploration works"}}],faqs:[{q:"Does Molar test every pull request automatically?",a:"Once the GitHub App is installed and you’ve picked the scenarios, Guard checks each pull request that has a preview deployment. With the GitHub Action instead, pass the preview URL as `base-url`."},{q:"Can previews use Clones?",a:"Supported workflows can pair a preview with available service clones."},{q:"What happens when a check fails?",a:"The run records a failed or blocked outcome with the available status, screenshots, and Trace references."}],cta:"Test a preview deployment",startHref:"/products/guard"},
  {path:"/solutions/workflow-automation","seoTitle":"Browser Workflow Automation for Forms & Downloads | Molar","seoDescription":"Describe a repeat browser task, such as downloading a report or filling an approved form, and use the returned file or fields in your next tool.",title:"Workflow automation | Molar",description:"Run repeat browser tasks such as forms, downloads, extraction, and page checks with clear access.",headline:"Automate the browser work you repeat.",intro:"Describe a task such as finding an invoice, downloading a report, or filling an approved form. Set the target and credentials, then use the returned file, fields, or status in the next tool.",kind:"solution",visual:"automation",highlights:[
  {
    "title": "Describe the job",
    "body": "Ask Molar to find an invoice, download a report, or fill an approved form."
  },
  {
    "title": "Work through the web app",
    "body": "The agent reads the page and follows the controls your team uses."
  },
  {
    "title": "Return the file or data",
    "body": "Use the captured output in your next tool, and check the run status before continuing."
  }
],sections:[{title:"Download reports and fill forms",body:"Run a task against an app you can access: download a report, update a project field, or verify a page state. Use the returned file or status in the next step.",bullets:["Fill an approved form","Download a report","Verify a page result"],visual:"automation"},{title:"Control what Molar can access and change",body:"Choose the target, credentials, and expected result before execution. Molar records whether the run completed, failed, or was blocked so you can inspect the action and its consequence.",bullets:["CLI and MCP entry points","Site-specific test accounts","Returned files and screenshots"],visual:"trace"}],faqs:[{q:"Is this only for testing?",a:"No. The same browser platform runs tasks in other web apps and tests your own."},{q:"Can an agent start a task?",a:"The CLI and MCP provide agent-accessible entry points with structured results."},{q:"Can automation make irreversible changes?",a:"Yes. The agent doesn’t pause before a purchase or a delete, and it only opens pages on your project’s hosts. Give it an account with only the access you’re comfortable handing over."}],cta:"Automate a browser task", ctaDescription: "Create a free workspace and describe the first task. Or check a public page first, no account needed.",startHref:"/platform/browser-agents"},
  {path:"/solutions/web-data-extraction","seoTitle":"Web Data Extraction with a Real Browser | Molar","seoDescription":"Describe the fields you need from a web app you can access, such as plan names or invoice numbers, and get the values back as a structured result.",title:"Web data extraction | Molar",description:"Read selected fields from an authorized web application through a real browser.",headline:"Turn a page into useful data.",intro:"Describe the fields you need from a web app you can access, such as plan names, prices, or invoice numbers. Molar opens the page you give it in a browser and returns the values in a structured result.",kind:"solution",visual:"data",highlights:[
  {
    "title": "Choose the fields",
    "body": "Request plan names and prices, invoice numbers, or the rows in a table."
  },
  {
    "title": "Reach the right page",
    "body": "The browser navigates to the page containing the records before reading them."
  },
  {
    "title": "Check the source",
    "body": "Review the returned fields alongside the captured page information."
  }
],sections:[{title:"From page to JSON",body:"Ask “read the current plan names and prices.” Molar opens the URL and returns the values. Pass the shape you want with `--schema`; the model fills it, so check the values against the page. Extraction reads one page and doesn’t sign in; for pages behind a login, run a task with `molar run` and a saved login.",code:"molar extract \"plan names and prices\" --url https://example.com/pricing --schema '{\"plans\":[{\"name\":\"string\",\"price\":\"number\"}]}' --json",codeLabel:"After npm install -g @molar/cli and molar login",bullets:["Visible page data","Schema-oriented requests","Structured output"],visual:"data"},{title:"Keep each value tied to its source",body:"Use extraction on applications and pages you are authorized to access. Request only the fields your next tool needs, then inspect the page details returned with them.",bullets:["Pages you can open without signing in","Relevant page state","Captured source details"],visual:"guard"}],faqs:[{q:"Can Molar extract from any website?",a:"Use Molar with targets you own or are authorized to access."},{q:"Does extraction use an API?",a:"No. Molar reads the page in a real browser and returns the values as JSON, through the CLI, MCP or the HTTP API."},{q:"Can I schedule extraction?",a:"Not from the dashboard yet. Run `molar extract` from your own scheduler, such as a cron job or a scheduled CI workflow."}],cta:"Extract from an authorized app", ctaDescription: "Create a free workspace and describe the first task. Or check a public page first, no account needed.",startHref:"/platform/browser-agents"},
  {"path": "/platform/browser-agents","seoTitle":"Browser Agent: Run Web Tasks in a Real Browser | Molar", "title": "Browser agents | Molar", "description": "Give Molar a website and a task. It works through the site in a real browser and returns the result, with a recording of every step.", "headline": "Give a browser a job to finish.", "intro": "Give Molar a website and a task, such as “download the latest invoice” or “check that login works.” The agent works through the site in a real browser and returns the result: a status, the file or fields you asked for, and a recording of every step.", "kind": "product", "visual": "automation", "highlights": [{"title": "Get a result you can use", "body": "Every run ends with a status (completed, failed or cancelled), any files or fields it collected, and links to its screenshots, video, network log and Playwright trace."}, {"title": "Start from where you work", "body": "Run tasks from the dashboard, the `molar` CLI, the HTTP API or any MCP client."}, {"title": "Sign in with saved logins", "body": "Store a test account as a saved login. Molar types it only on your project’s own hosts."}], "sections": [{"title": "Describe the task and the website", "body": "Choose a URL and a clear goal, such as “find the latest invoice and download it.” Molar opens the site, signs in with your saved login, works through the pages and returns what it found.", "bullets": ["Plain-English goals", "Saved logins for sign-in", "Status, files and recordings"], "code": "molar run \"download the latest invoice\" \\\n  --url https://billing.example.com --json", "codeLabel": "After npm install -g @molar/cli and molar login"}, {"title": "Call it from your own code", "body": "Start the same task over HTTP with an API token from the dashboard, then poll `GET /api/v1/agent/tasks/{id}` for the result.", "code": "curl -X POST https://api.molar.it/api/v1/agent/tasks \\\n  -H \"Authorization: Bearer $MOLAR_TOKEN\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"url\": \"https://billing.example.com\",\n       \"goal\": \"download the latest invoice\"}'", "codeLabel": "HTTP API", "link": {"href": "https://docs.molar.it/docs/platform/universal-automation", "label": "Read the API guide"}}, {"title": "Where Molar fits", "body": "Molar runs both the agent and the browser, then returns a result. You don’t manage browser sessions or write selectors. If you want raw hosted browsers to drive with your own code, a browser infrastructure provider fits better. If you want an agent library inside your own process, use an open-source agent SDK."}, {"title": "Use test accounts", "body": "The agent clicks, types and submits forms the way a person would, and it doesn’t pause before a purchase or a delete. It opens pages only on your project’s base URL and the hosts you allow. Point it at test accounts, not at accounts that can move real money."}], "faqs": [{"q": "What can a browser agent do?", "a": "Open pages, sign in with a saved login, fill forms, read information, download files and check that a page shows what you expect."}, {"q": "Can I watch a run?", "a": "Yes. While a hosted run is working, its live view shows the browser in real time, read-only. During beta, the video, screenshots and trace may remain longer than 5 days; contact pratik@molar.it to request deletion."}, {"q": "Where can the agent go?", "a": "Only to pages on your project’s base URL and the hosts you allow. Hosted runs can’t reach private networks."}, {"q": "What does it cost?", "a": "Molar is free during the beta, with up to 25 hosted runs a day per organization."}], "cta": "Give a browser a job", "ctaDescription": "Create a free workspace and describe the first task. Or check a public page first, no account needed."},
  {"path": "/platform/live-view","seoTitle":"Live View & Recordings for Browser Agent Runs | Molar", "title": "Live view and recordings | Molar", "description": "Watch a hosted run live, read-only, then replay its video, screenshots, network log and Playwright trace.", "headline": "Watch a run while it works.", "intro": "Every hosted run has a live view: a read-only stream of the browser while the agent works. When the run ends, its video, screenshots, network log and Playwright trace show exactly what happened.", "kind": "product", "visual": "live", "highlights": [{"title": "Live while it runs", "body": "Open the live view from the dashboard, or from `live_view_url` in the CLI’s JSON output or an MCP client, while the run is working."}, {"title": "Recorded every time", "body": "Hosted runs record a video, a screenshot for each step, a HAR network log and a Playwright trace."}, {"title": "Share with your team", "body": "Send a run link to a teammate, or let a coding agent read the same steps and recordings."}], "sections": [{"title": "Watch a hosted run", "body": "Start a task or a check, then open its live view. You see the browser as the agent clicks and types, and the run status as it changes.", "bullets": ["Read-only live stream", "Run status as it changes", "Link in CLI and MCP output"]}, {"title": "Replay it afterwards", "body": "When the run finishes, open the recording and the step list. Each step has its screenshot, and the network log and console show the requests behind it. During beta, recordings may remain longer than 5 days; contact pratik@molar.it to request deletion.", "bullets": ["WebM video", "A screenshot for each step", "HAR log and Playwright trace"]}, {"title": "What’s available today", "body": "Live view is read-only. Taking control of the browser during a run isn’t available yet.", "bullets": ["Live view (read-only): every hosted run", "Video, screenshots, HAR and trace: every hosted run", "Take control during a run: not yet"]}], "faqs": [{"q": "Is live view available for every run?", "a": "For every hosted run while it is working."}, {"q": "Who can open a live view link?", "a": "Only signed-in members of your organization. The link carries no access of its own."}, {"q": "Can I take control of the browser?", "a": "Not yet. Live view is read-only today."}, {"q": "How long are recordings kept?", "a": "During beta, recordings may remain longer than 5 days. Contact pratik@molar.it to request deletion, and download anything you need to keep."}, {"q": "Does live view replace Trace?", "a": "No. Live view shows the run as it happens. Trace is where you investigate afterwards, with steps, requests, console messages and screenshots side by side."}], "cta": "See a run from start to finish"},
  {
    "path": "/platform/swarm",
    "seoTitle": "Multi-user Browser Testing by Role and Viewport | Molar",
    "seoDescription": "Explore a site across combinations of roles, account states, and screen sizes. Review the plan, then inspect the pages and flows the browsers found.",
    "title": "Multi-user tests | Molar",
    "description": "Explore a site across combinations of roles, account states, and screen sizes.",
    "headline": "Explore your app as different users.",
    "intro": "Choose roles, account states, and screen sizes. Molar plans a set of combinations to explore so you can review what the browsers found.",
    "kind": "product",
    "visual": "swarm",
    "preview": true,
    "highlights": [
      {
        "title": "Choose the personas",
        "body": "Plan with roles, account states, and screen sizes that matter to your app."
      },
      {
        "title": "Review coverage before running",
        "body": "Molar samples combinations of the factors you choose and shows the plan before you start."
      },
      {
        "title": "Inspect what the browsers find",
        "body": "Follow the exploration and review verified pages, flows, and findings."
      }
    ],
    "sections": [
      {
        "title": "Start with a URL and test settings",
        "body": "Open Test as different users, pick a seed URL, and choose the factors. From the CLI, run molar swarm run with one --persona for each user type to start the exploration.",
        "link": {
          "href": "https://docs.molar.it/docs/platform/swarm/",
          "label": "Read the multi-user guide"
        }
      },
      {
        "title": "Watch a scripted team invitation",
        "body": "This recorded Playwright example opens separate admin and member browsers. Auth and Email Clones supply the accounts and invitation email.",
        "link": {
          "href": "/examples/team-invitation",
          "label": "Watch the invitation example"
        }
      }
    ],
    "faqs": [
      {
        "q": "What should I bring?",
        "a": "Bring your app URL and the roles, account states, and screen sizes you want to explore."
      },
      {
        "q": "Can I set limits before starting?",
        "a": "Set limits for parallel workers, verified pages, run time, and spend in the swarm CLI."
      }
    ],
    "cta": "Plan a multi-user exploration",
    "docHref": "https://docs.molar.it/docs/platform/swarm/",
    "heroDetail": true,
    "ctaDescription": "Pick the combinations you want to explore and review the plan before starting."
  },
  {"path": "/platform/developer-tools","seoTitle":"CLI, MCP Server & API for Coding Agents | Molar","seoDescription":"Install the molar CLI, connect Claude Code, Cursor, Codex or any MCP client, or call the HTTP API. Every check returns JSON your coding agent can read.", "title": "Developer tools | Molar", "description": "Install the molar CLI, connect any MCP client or call the HTTP API. Every check returns JSON your coding agent can read.", "headline": "Let your coding agent test its changes.", "intro": "Install the `molar` CLI, sign in once, and check your app in a real browser from your terminal, a CI job or any MCP client. Every check returns JSON your agent can read: pass or fail, the reason, and links to the screenshots and recording.", "kind": "product", "visual": "terminal", "highlights": [{"title": "CLI", "body": "`molar verify` checks a claim about a page. `molar run` completes a task. Add `--json` for scripts and agents."}, {"title": "MCP", "body": "Connect Claude Code, Cursor, Codex or any MCP client to `https://api.molar.it/mcp`."}, {"title": "HTTP API", "body": "Start a task with `POST https://api.molar.it/api/v1/agent/tasks` and an API token, then poll `GET /api/v1/agent/tasks/{id}`. A task is `running`, then `completed`, `failed` or `cancelled`."}], "sections": [{"title": "Install and run your first check", "body": "Install the CLI, sign in with an API token from the dashboard, then check your local app. Runs against localhost use a browser on your own machine.", "bullets": ["Node.js 18 or later", "Local and hosted runs", "JSON output"], "code": "npm install -g @molar/cli\nmolar login\nmolar verify \"the login form is visible\" \\\n  --url http://localhost:3000 --json", "codeLabel": "Terminal", "link": {"href": "/solutions/coding-agents", "label": "Why teams use Molar with coding agents"}}, {"title": "Connect an MCP client", "body": "Add Molar as a remote MCP server. It signs in with OAuth, or with an API token. For a local server, run `molar mcp serve`.", "bullets": ["Tools for tasks, checks, traces and clones", "OAuth 2.1 with PKCE, or an API token", "100 requests a minute per token"], "code": "claude mcp add --transport http molar \\\n  https://api.molar.it/mcp", "codeLabel": "Claude Code", "link": {"href": "https://mcp.molar.it", "label": "Setup steps for other MCP clients"}}, {"title": "Read the result", "body": "`--json` output tells your agent whether the check passed (`pass`, and `ok`, which matches it), why (`rationale`), what kind of failure it was (`failure_taxonomy`), and where to look (`live_view_url`, `artifact_manifest_url`, `task_id`). A failed check adds a `hint`; `timed_out` says whether the CLI stopped waiting. The command exits 1 when the check fails."}, {"title": "Set up a repository", "body": "`npx molar-agent init` adds Molar’s project files to a repository: `.molar/config.toml`, an `AGENTS.md` section for coding agents and an MCP config for Cursor. It doesn’t install the CLI. Run `npm install -g @molar/cli` for that."}, {"title": "Keep your Playwright tests", "body": "Molar checks run alongside your existing Playwright suite. Cartographer can also export what it explored as plain Playwright tests that run with `npx playwright test`, with no Molar account needed."}], "faqs": [{"q": "Which command should I start with?", "a": "Use `molar verify` to check a claim about a page and `molar run` for a task. Add `--json` for agent output."}, {"q": "Where is the hosted MCP endpoint?", "a": "https://api.molar.it/mcp. The page at mcp.molar.it has setup steps for each client."}, {"q": "Is there a rate limit?", "a": "MCP allows 100 requests a minute per token. During the beta, each organization gets up to 25 hosted runs a day. Runs on localhost use your own machine."}, {"q": "Can I keep Playwright?", "a": "Yes. Molar checks run alongside your Playwright tests, and exported tests are plain Playwright files."}], "cta": "Connect your coding agent"},
  {"path": "/platform/launch-browser", "heroDetail": true, "docHref": "https://docs.molar.it/docs/platform/launch-browser/", "seoTitle": "Stealth Cloud Browser for AI Agents & Playwright | Molar", "title": "Launch a browser | Molar", "description": "A stealth cloud browser for your agents and scripts: connect Playwright or Puppeteer, watch it live, take over by hand and keep a recording.", "headline": "A stealth browser for your agents.", "intro": "Start a cloud browser that looks like a person’s Chrome, not a bot. Your agent or your Playwright and Puppeteer code drives it; you watch live, take over when it needs a hand, and stop it when you are done.", "kind": "product", "visual": "live",
   "highlights": [{"title": "Built not to look like a bot", "body": "A stealth Chrome with no automation flags and a consistent fingerprint for the whole session, so sites with bot checks see an ordinary visitor."}, {"title": "Connect your code", "body": "Start it with an API key that has the Launch browsers permission, and you get back an address that works as it is in Playwright’s `connectOverCDP` or Puppeteer’s `connect`."}, {"title": "Watch or take over", "body": "See every click live in the dashboard, and click and type in it yourself when a step needs a person."}],
   "sections": [{"title": "Start one, connect to it", "body": "Choose a starting page, a time limit and, if you have one, a saved profile so the browser starts signed in. Started from your code with an API key, the response includes a ready-to-use address and a link to watch it. Started from the dashboard, add your API key to the address.", "bullets": ["Desktop-sized window (1440×900) by default", "Start signed in with a saved profile", "Opens public websites"], "code": "const browser = await chromium.connectOverCDP(cdp_url);\nconst page = browser.contexts()[0].pages()[0];\nawait page.goto('https://example.com');", "codeLabel": "Playwright"},
    {"title": "Watch, take over, record", "body": "The live view shows the browser as your code drives it, and you can click and type in it yourself, for a code your phone received or a step the agent should not guess. Recorded sessions keep a video you can download. A browser stops when you stop it, at its time limit, or after 10 idle minutes.", "bullets": ["Live view you can click and type in", "Video recording (sessions up to 30 minutes)", "Stops itself when idle"]},
    {"title": "From a coding agent", "body": "Give your coding agent a key with the Launch browsers permission. It can use `molar browser launch` or the REST API to start a session, connect Playwright to the returned address, and stop the browser when finished.", "link": {"href": "https://docs.molar.it/docs/platform/launch-browser/#from-a-coding-agent", "label": "Read the CLI and API examples"}},
    {"title": "What stealth covers, and what it does not", "body": "The browser hides the signs automation usually leaves and keeps one consistent identity per session, which gets it past many bot checks. It runs from Molar’s servers: country-specific proxies are not available yet, it does not solve CAPTCHAs, and some sites still block automated visitors."},
    {"title": "Limits during the beta", "body": "Up to 2 browsers at a time per workspace, each for up to 4 hours."}],
   "faqs": [{"q": "Which tools can connect?", "a": "Playwright and Puppeteer, or anything else that drives Chrome through the Chrome DevTools Protocol (CDP)."}, {"q": "Will it get past bot protection?", "a": "Often. It looks like an ordinary Chrome visitor, which is enough for many bot checks. It does not solve CAPTCHAs, uses Molar’s server address rather than a residential one, and some sites still block it."}, {"q": "Can it open my localhost or a private network?", "a": "No. Launched browsers open public sites only. Use the Molar CLI to check an app on your own machine."}, {"q": "Do I need an API key?", "a": "To connect from code, yes: create one in Settings with the Launch browsers permission. Starting a browser with it returns an address with a one-time key for that browser, shown once. For a browser started in the dashboard, add your API key to its address."}, {"q": "Can I start signed in?", "a": "Yes. Pick a saved browser profile and the browser starts with its sign-in."}],
   "cta": "Start your first browser"},
  {"path": "/platform/saved-tests", "heroDetail": true, "seoTitle": "Playwright Tests Saved to Your GitHub Repo | Molar", "title": "Saved tests | Molar", "description": "Molar keeps each project’s tests in a GitHub repository as plain instructions with a replay-checked Playwright test, and runs them on every push.", "headline": "Your tests, in a repo you can read.", "intro": "Every test Molar saves goes into the project’s GitHub repository: the instruction you wrote and the Playwright test it became. Every push runs them.", "kind": "product", "visual": "preview",
   "highlights": [{"title": "Written in plain English", "body": "Each test starts as a short instruction, such as “sign up and check the welcome email arrives”, saved as a text file."}, {"title": "Turned into real Playwright", "body": "Beside it sits the Playwright test Molar wrote from it, replayed once before it was saved."}, {"title": "Runs on every push", "body": "Push to the repository and Molar runs the saved tests, or run one from the dashboard."}],
   "sections": [{"title": "One folder per test", "body": "A saved test is two files: the instruction and the Playwright test that carries it out. Read them, review them in a pull request, or run them with `npx playwright test`.", "bullets": ["The instruction, in plain English", "The Playwright test that carries it out", "Everything Playwright needs to run it"]},
    {"title": "Every push is checked", "body": "When the repository changes, Molar runs its saved tests and shows each result with its steps and screenshots. Run a single test from the dashboard at any time.", "bullets": ["Runs on push", "Run one test on demand", "Results with steps and screenshots"]},
    {"title": "Rename it to fit", "body": "Rename the repository from the dashboard when the project’s name changes. Saved tests, runs and checks move with it."}],
   "faqs": [{"q": "Do I need Molar to run the tests?", "a": "No. They are ordinary Playwright tests. Run them yourself with `npx playwright test`."}, {"q": "Where is the repository?", "a": "On GitHub, one per project, connected through the Molar GitHub app."}, {"q": "What happens when a test breaks?", "a": "The failed run shows the step, the screenshot and the network request behind it, and Molar can suggest a fix."}],
   "cta": "Save your first test"},
  {"path": "/platform/coverage", "heroDetail": true, "seoTitle": "UI Test Coverage for Pages & User Flows | Molar", "title": "Coverage | Molar", "description": "See which pages and flows your saved tests cover, which they miss, and how your runs went day by day.", "headline": "See what your tests cover.", "intro": "Code coverage can’t tell you whether checkout is tested. Coverage shows which pages and user flows your end-to-end tests reach, which they miss, and how your test runs went each day.", "kind": "product", "visual": "explore",
   "highlights": [{"title": "Pages your tests reach", "body": "For each site, the pages your saved tests visit and how many tests reach each one."}, {"title": "Gaps you can close", "body": "A page with no test is one click from a new test that starts there."}, {"title": "Every day of runs", "body": "A grid of your runs, one square a day, colored by how they went."}],
   "sections": [{"title": "Site by site", "body": "Coverage groups pages by site and counts the tests that reach each one, so a page that only one test touches stands out.", "bullets": ["Pages per site", "Tests per page", "Pages with no test"]},
    {"title": "Six months of runs at a glance", "body": "The activity grid shows each day’s runs over the last 26 weeks. Darker green means more runs; amber days had some failures, and red days failed more often than not.", "bullets": ["One square per day", "Darker green for busier days", "Hover a day for its passed and failed runs"]}],
   "faqs": [{"q": "Where does coverage come from?", "a": "From the pages your saved tests visit when they run."}, {"q": "Does it count tests I run outside Molar?", "a": "No. It counts the saved tests and runs Molar records."}],
   "cta": "See your coverage"},
  {"path": "/solutions/scheduled-checks", "heroDetail": true, "guides": [["/blog/monitor-signup-and-checkout-in-production","Monitor your sign-up and checkout in production","Run a browser test against your live site on a schedule, without junk data or card charges. Covers a GitHub Actions version, a Molar version and an alert rule."],["/blog/synthetic-monitoring-production","Check that important tasks still work in production","Choose browser checks, test accounts, schedules, and alerts for the application your customers use."]], "docHref": "https://docs.molar.it/docs/guard/production-monitoring/", "seoTitle": "Real-Browser Website Monitoring: Signup & Checkout | Molar", "title": "Scheduled checks | Molar", "description": "Run a saved test against your live site on a schedule. When it fails you get the run with each step, its screenshot and the network requests behind it.", "headline": "Know when the live site breaks.", "intro": "Synthetic monitoring with the tests you already have. Molar runs a saved test against your live site on a schedule you choose, such as every hour, and when it fails you get the run that shows what broke, before your customers notice.", "kind": "solution", "visual": "preview",
   "highlights": [{"title": "On a schedule", "body": "Choose a schedule for each test, such as every hour."}, {"title": "You decide what repeats", "body": "Molar tells you when a test changes data, such as a sign-up or a purchase, and schedules it only after you turn it on."}, {"title": "A fix when it breaks", "body": "Choose what happens on a failure: suggest a fix, open a pull request with one, or nothing."}],
   "sections": [{"title": "Pick a test and a cadence", "body": "Start from any saved test. Choose how often it runs against your live site and what Molar does when it fails.", "bullets": ["A schedule for each test, such as every hour", "HTTPS sites", "Suggest fixes or open pull requests"]},
    {"title": "When it fails", "body": "A failed check is logged as an incident with the run attached: each step, its screenshot and the network requests behind it. You can also run the same test against Molar’s stand-ins for services like Stripe, to tell a bug in your app from an outage at a provider.", "bullets": ["An incident with the failed run", "Every step with its screenshot", "Optional comparison with service stand-ins"]}],
   "faqs": [{"q": "Can I schedule a test that changes data?", "a": "Yes. Molar tells you when a test changes data, such as a sign-up or a purchase, and schedules it only after you turn it on. Use test accounts and test mode."}, {"q": "Which tests can I schedule?", "a": "A saved test for an HTTPS site. Some sites can’t be scheduled yet."}, {"q": "Can it fix the test for me?", "a": "It can suggest a fix or open a pull request with one. You choose per check."}],
   "cta": "Schedule your first check"},
];
pages.push(...extraPages.map(page));
