# External task imports

Open **Imports** from the board, choose an active destination project, provider,
source and any provider filters, then preview. Nothing is created until you
explicitly select candidates and choose **Import selected**. The results show
created, skipped and failed items; retrying skips existing imports, even when
the local card is archived. Local edits are never overwritten. Imports create
ordinary active backlog cards with normal priority; the task detail links to
the original. Provenance is included in JSON exports and database backups.

Optionally select one existing label before preview. Only global labels and
labels available to the destination project appear. The label applies to newly
created cards only: existing, skipped and archived imports are never relabeled.
Changing the label clears the preview; changing project also resets the label.
No label is selected by default, and selection is not remembered. Label prompt
templates work as they do for other tasks. Remote labels are not copied and
labels are never created by importing.

## Redmine

In **Settings → Integration**, add a named Redmine connection with its base URL
(a path prefix is supported) and the account holder's personal API key. Use
**Check account** to identify that key's account. Connections are shared by all
Kanso browser sessions: **Me** always means the owner of the selected Redmine
key, not a separate Kanso identity. Keys are write-only in the UI, survive
logout and are sent upstream only in the `X-Redmine-API-Key` header. Deleting a
connection deletes the saved key but does not revoke it in Redmine.

The server stores keys **unencrypted** in `redmine-connections.json` next to the
database, using an atomic mode-0600 file. JSON exports and database-only backups
exclude this file; full filesystem backups include it and must be protected.
HTTP does not encrypt keys in transit: prefer HTTPS. Private and local HTTP(S)
instances are allowed, so any Kanso browser session can direct the server to
call private addresses. Give browser access only to trusted humans.

Choose an existing active Kanso project, Redmine and a connection. Discover
accessible active projects, then select all or one project. Closed projects are
not offered. Selecting one project excludes its subprojects. The default is open
issues and all assignees, without a watcher restriction.

In **Settings → Projects → Redmine projects**, select a connection and check
preferred Redmine projects, then **Save Redmine projects**. A Kanso project can
have multiple associations across multiple connections; saving applies to all
connections. In Imports, **All accessible projects** remains first and selected
by default, followed by associated projects and then other accessible projects.
Both groups retain Redmine's order. Changing destination project or connection
refreshes these priorities. Associations are preferences, never restrictions:
they do not change preview/import filtering. With no associations, behavior is
unchanged.

Closed or inaccessible projects are not offered in imports, but their
associations survive until removed; settings show unavailable saved IDs so they
can be explicitly unchecked. Deleting a connection or changing its server URL
clears its associations. Renaming it or rotating its key preserves them.
Associations are included in database backups, not JSON exports, and contain
no credentials.

![Project settings with preferred Redmine projects](screenshots/kanso-46/project-settings.png)

![Associated projects listed first in Redmine import](screenshots/kanso-46/import-priorities.png)

Choose a numeric Redmine user ID or **Me** for assignee, and optionally
**Watched by me**. AND/OR applies only to these two restricted predicates;
project and state always apply to both. When either predicate is unrestricted,
only the other one applies. The preview is read-only; select individual issues
before importing. The original description is preserved as text, without Textile
conversion, with a Redmine reference and upstream link.

This is manual, one-way issue import only: no project creation, status mapping,
synchronization or upstream writes. New cards start in backlog with normal
priority; assignees, comments, attachments and other issue metadata are not
copied. Identity is the normalized scheme, host, port and base path plus numeric
issue ID; changing a connection name or key does not change it. Alternate DNS
aliases or different schemes cannot be automatically recognized as the same
instance. A changed or deleted connection invalidates its pending previews.
Searches are bounded to 200 issues and 2 MiB; errors or oversized searches
require narrower filters instead of returning an incomplete list.

## GitHub

In **Settings → Projects**, open **GitHub repositories** for the destination
project. Add one or more `owner/repo` repositories and independently enable
Issues, PRs to review, and PRs to follow; save the configuration. Only humans
can configure or use imports. On **Imports**, select the destination project,
GitHub, one linked repository and one enabled category. Blank username means
the server's authenticated GitHub user. For issues, choose **All issue
assignees** to explicitly include all assignees instead. An explicit username
selects an assignee, requested reviewer, or author respectively.

![Project settings with multiple GitHub repositories and enabled categories](screenshots/kanso-2/repository-settings.png)

![GitHub issue preview with an already imported item](screenshots/kanso-2/import-preview.png)

The screenshots use fictional repositories and fixture data.

Issues are open issues, not PRs. **PRs to review** includes open, non-draft PRs
with an outstanding direct request for the selected user. Two checkboxes,
unchecked by default, broaden the results: **No reviewer requested** adds PRs
with no pending user or team review requests, and **Review requested from others**
adds PRs with a pending request for an individual other than the selected user.
You can select either or both. The authenticated account's own PRs and team-only
requests are excluded.

![GitHub review preview with both additional filters checked](screenshots/kanso-50/review-filters.png)

Follow candidates are open PRs authored by the selected user, including drafts.
The GitHub node ID deduplicates an item across repository renames and PR
categories per Kanso project; the first category and local changes remain
untouched. Import is manual and read-only: there is no sync, monitoring,
notification, automatic transition, or GitHub write. Comments, reviews,
attachments and Actions logs are not copied.

New cards are titled with the GitHub record type and number: `Issue #547 - …`,
`Review PR #1547 - …`, or `Follow PR #4756 - …`. The original title follows the
prefix. The prefix applies only to cards created by an import; repeat imports
skip existing cards and never rename them. Titles that would exceed the
200-character limit only after prefixing are reported individually as invalid;
source titles are never truncated.

![GitHub issue preview with type and number prefixes](screenshots/kanso-44/preview-desktop.png)

GitHub connection management is global under **Settings → Integration**; all
projects and people share the same active account. “Me” is not the current
Kanso user. Connect opens GitHub's device flow and reconnect requires explicit
confirmation of this global impact. A single login can run at a time. Its code
is visible only to the browser session that started it; a refresh in that
session resumes the local attempt. Cancel stops the local process but cannot
revoke an authorization already granted to GitHub. Browser login requires gh
2.97.0, the version tested for headless device-code output. Other versions fail
safely and use the operator-login fallback below. Kanso does not run login in
an import request and never asks for a token or device code in a comment.
The container pins Alpine's `github-cli=2.97.0-r2`; an unavailable pinned
package makes the image build fail rather than silently enabling an untested
adapter. Re-test the headless flow before changing the pin.

![Desktop GitHub connection settings during a fixture login](screenshots/kanso-22/desktop.png)

![Mobile GitHub connection settings during a fixture login](screenshots/kanso-22/mobile.png)

These screenshots and the desktop/mobile browser checks use a disposable local
server and a fake CLI. The displayed code is synthetic; no real GitHub device
authorization or credential was used. Checks covered copy, same-session reload,
another session's restricted view, and cancellation. The fake CLI was scoped to
that disposable server and was never installed into the review instance.
To repeat the browser checks after `cargo build --bin kanso`, run
`PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node scripts/test-github-settings.mjs`.
Set `KANSO_GH_SCREENSHOTS` to an existing output directory to regenerate the
two fixture screenshots. The script creates and removes its own isolated data
and fake CLI under `~/.cache/tmp/opencode`.

Install `gh` and authenticate to github.com as the same OS user and environment
as the Kanso server. A login on a laptop is not a login for a remote server.
Alternatively, on a non-container host, the operator can run
`gh auth login --hostname github.com --web --git-protocol https --skip-ssh-key`
as that server user and complete the device flow in a browser. The
[container instructions](../README.md#container) and
[deployment runbook](DEPLOY.md) cover persistence, rootless uid mapping and
credential protection. `gh` may fall back to storing credentials unencrypted;
protect the persistent volume and its backups. GitHub's default `gh` grant may
allow writes even though Kanso's importer is read-only. If `GH_TOKEN` or
`GITHUB_TOKEN` supplies the active credential, Kanso displays operator-managed
authentication and disables browser reconnect; change that environment through
the operator instead. If status or login is unavailable, the CLI is missing or
incompatible, or its output is unexpected, use the operator shell login above.
If preview fails, check that `gh` is authenticated and that the account can read
the linked repository. No raw subprocess diagnostics or credentials are returned
to the browser.

The GitHub adapter bounds each preview to 30 seconds, three pages of 100
remote records, 4 MiB per response, and 200 matching candidates. An incomplete
or failed query returns an error rather than an empty or partial success.
Oversized item content is explicitly marked invalid, not imported or silently
truncated. Repository source configuration can be removed or disabled between
preview and confirmation; confirmation checks it again transactionally.

If GitHub returns more records than these bounds permit, choose a smaller
repository or increase the adapter's bounds before retrying. Kanso will not
silently claim that a partial result is complete. After changing repository permissions or the server's gh login,
request a new preview. Never paste tokens into a repository name, username
filter, task, comment, or diagnostic report.

## Provider extension contract

Implement `importer::Provider` and register it in the server's `AppState` via
`with_import_providers`. Production registers the GitHub and Redmine adapters.
`info()` describes public, non-secret provider metadata, source choices and
filter identifiers; the browser supplies typed Redmine controls.
`project_info()` may resolve sources from local configuration under the database
lock and must not perform remote I/O. `preview()` validates filter semantics and
performs remote I/O on a blocking worker, without a database lock. The adapter
owns authentication, pagination, source configuration and category semantics. It must
not put credentials in controls, results, URLs, task content, logs or errors.
`info()` must be fast and nonblocking. The shared layer does not time out or
cancel `preview()`; each adapter must set connection, read and overall request
deadlines and bound pagination and response sizes itself. The shared preview
limits are enforced after the adapter returns, not while it fetches data.
All returned errors are sanitized. A source must have a stable ID; a provider
may expose multiple sources. Each candidate's `identity` must identify the
logical item across those sources, including any relevant category distinctions;
do not use mutable titles or URLs as identity. The provider ID is part of the
deduplication key, scoped to the destination project.

Previews are held only in memory, bound to the authenticated session or token,
project, provider, source and optional label ID, expire after ten minutes, and
are limited to 200 candidates and 2 MiB. Starting a newer, well-formed preview
request invalidates the caller's prior one, even if validation or the provider
call fails.
Confirmation accepts only distinct indexes into that server snapshot, not
candidate content. A restart or expired snapshot requires a new preview.
Omitting `label_id` in preview keeps the existing behavior of creating
unlabeled tasks. A selected label must exist and be available to the destination
at preview and confirmation; each new-card transaction checks again and
atomically adds the label and its activity. If the label becomes unavailable,
confirmation rejects the batch before creation or reports individual failures
if availability changes later.
Candidate identities and kinds must be nonempty, bounded and free of control
characters; source URLs must be safe HTTP(S) URLs without userinfo. Existing
title and description limits apply. Invalid items are reported individually,
without truncation. Each successful item and its provenance is committed
atomically before its normal creation event is published.

The API endpoints are `GET /api/imports/providers`, `POST /api/imports/preview`,
and `POST /api/imports/confirm`; all require human authorization and use normal
cookie CSRF protection. Providers are trusted server-side code, not plugins or
client-supplied candidates. `tests/api.rs` contains a test-only adapter and
exercises the end-to-end flow without cloud access.

Connection management uses `GET /api/github/status` (cached status),
`POST /api/github/status` (refresh), and `GET`, `POST` or `DELETE
/api/github/login` (progress, start with `{"confirmed":true|false}`, cancel).
These endpoints require a human browser session cookie, reject all bearer
tokens, return `Cache-Control: no-store`, and use normal cookie CSRF protection
for mutations. Device material is returned only to the starting session.

## API workflow

1. `GET /api/imports/providers?project_id=<id>` returns provider IDs/names, available source
   IDs/names, and filter IDs/labels. An empty array means no provider is
   registered. Adapters validate filter semantics; provider-specific browser
   controls can expose typed selections.
   Without `project_id`, only global metadata is returned. For GitHub, a source
   ID is `owner/repo|issues`, `owner/repo|review`, or `owner/repo|follow`, and
   only enabled sources for that project are returned. Omitting the `user`
   filter means the gh account; `{"user":""}` means all assignees for issues
   only. Other values are explicit usernames.
2. `POST /api/imports/preview` accepts the following shape (IDs below are
   illustrative):

   ```json
   {
     "project_id": "existing-project-uuid",
     "provider": "provider-id",
     "source": "source-id",
     "label_id": "existing-label-uuid",
     "filters": {"query": "assigned to me"}
   }
   ```

   `label_id` is optional; omit it or set it to `null` for no label.
   The preview response contains `preview_id` and a `candidates` array. Each
   item has an `index`, normalized `candidate`, `valid` flag, and an `existing`
   local task reference or `null`. The normalized candidate contains `identity`, `kind`, `title`,
   `description`, and `source_url`. When source content cannot be copied due to
   its size, `invalid_reason` explains why the item is ineligible; the item is
   not silently truncated or imported. Previewing never creates cards.
3. `POST /api/imports/confirm` accepts only snapshot context and selected indexes:

   ```json
   {
     "preview_id": "server-returned-preview-id",
     "project_id": "existing-project-uuid",
     "provider": "provider-id",
     "source": "source-id",
     "selected": [0, 2]
   }
   ```

   It returns an array of `{index, status, reference, message}` outcomes.
   `status` is `created`, `skipped`, or `failed`; `reference` is a local task
   reference when available, and `message` is a safe error or `null`. Selection
   must be nonempty and indexes distinct. Task content cannot be supplied or
   edited by the client at confirmation. Retry the same snapshot/selection after
   an uncertain result; successful prior imports are skipped. If the snapshot
   expired or was invalidated, obtain a new preview and select again.

All calls must use the same authenticated human session or token. The cache
holds at most 50 previews globally, evicting the oldest at capacity; each human
identity has at most one current preview. Missing/expired/context-mismatched
snapshots return `409`; invalid controls/selections return `400`; sanitized
provider failures or oversized previews return `503`. Provider-wide failure
must not be treated as a successful empty result. Invalid individual items
remain visible in preview and fail individually if selected through the API.

Humans can inspect or replace a project's complete repository configuration via
`GET` or `PUT /api/projects/<id>/github-repositories`. PUT accepts an array of
objects such as `{"repository":"owner/repo","issues":true,"review":false,"follow":true}`.
The list is replaced atomically; repository names are unique case-insensitively.
An empty list unlinks all repositories. Cookie requests require CSRF protection.

Humans can inspect or atomically replace Redmine project associations via
`GET` or `PUT /api/projects/<id>/redmine-projects`. PUT accepts an array of
`{"connection_id":"existing-connection-uuid","redmine_project_id":123}` objects
(maximum 1000, positive numeric IDs, no duplicate pairs). An optional
`connection_url` per object must match the connection's canonical URL, otherwise
the request returns `409`; the settings UI supplies this to prevent stale edits
from binding IDs to a changed server. GET returns IDs, not names or credentials.
An empty list removes all associations. Mutation requires an active destination
project and cookie CSRF protection. IDs need not be currently accessible, so
saving other associations does not erase temporarily unavailable projects.

`GET /api/integration/redmine/<connection-id>/discover?project_id=<kanso-project-id>`
returns the same accessible active projects, ordered with that destination's
associations first. Omitting `project_id` preserves upstream order. Discovery
requires a browser session; an explicit missing/archived destination returns
`404`. Remote failures retain the existing safe errors, never a partial list.
