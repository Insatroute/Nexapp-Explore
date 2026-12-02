# Keeping the knowledge base current by itself

`scripts/auto-update.sh` rebuilds and publishes the knowledge base whenever this repository or the Nexapp TrustIQ console
source (`../Nexapp-TrustIQ-NAC`, or `TRUSTIQ_REPO`) has a new commit. With nothing new it ends at once. A run that fails, for
example because a task guide names a button the console no longer has, publishes nothing and is tried again 10 minutes later.

Every handbook is built from this one repository on one server. The checkouts it needs on that machine:

| Checkout | Branch | Used for |
|---|---|---|
| this repository | `sse-user-manual` | the knowledge-base site |
| `../Nexapp-TrustIQ-NAC` (or `TRUSTIQ_REPO`) | `main` | the TrustIQ handbook and its screenshots |

Install it once on the machine that publishes the knowledge base, as the user that owns the checkouts:

```bash
mkdir -p ~/.config/systemd/user
cp scripts/systemd/nexapp-kb-update.service scripts/systemd/nexapp-kb-update.timer ~/.config/systemd/user/
# set KB_HOST (and KB_REMOTE_DIR if not ~/kb) in the .service file, as for scripts/publish.sh,
# and KB_PUBLIC_URL (the address readers open, e.g. https://kb.example.com/kb) for the TrustIQ change feed
systemctl --user daemon-reload
systemctl --user enable --now nexapp-kb-update.timer
loginctl enable-linger "$USER"            # keep the timer running when nobody is logged in

systemctl --user start nexapp-kb-update   # run it now
journalctl --user -u nexapp-kb-update -f  # watch it
```

`scripts/auto-update.sh --force` rebuilds and publishes even when nothing changed. Screenshots are retaken when Chromium or
Chrome is installed on that machine; set `SHOTS=0` to keep the committed ones.
