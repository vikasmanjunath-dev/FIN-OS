# Rotate the voice key and close the exposure

Owner steps. Nothing here has been run.

1. Treat the old voice TLS key as public: it is in the history of a public repository. Stop using it and its certificate everywhere.
2. The voice server now defaults to plain `ws://127.0.0.1`. Create a new key only if you need TLS, and keep it outside the repository folder.
3. Make the GitHub repository private while you clean it.
4. Rewriting history (for example with `git filter-repo`) is destructive: take a full backup first, pause all agents, and expect every clone and branch to need re-cloning. It does not remove copies others already fetched, which is why step 1 comes first.
5. Stop the live site serving internal files: check in Vercel why `.vercelignore` is not applied to the deployment, redeploy, then run `bash scripts/probe_exposure.sh`.
6. Rotate any other credential that was ever committed.
