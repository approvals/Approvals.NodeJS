---
name: aiattentiondashboard
description: Start the AI Attention Dashboard, or do nothing if it is already running.
---

# AI Attention Dashboard startup

## Main agent

### Initialise

1. Start a dashboard subagent on a small dedicated fast model before running any dashboard commands. Reuse the dashboard subagent if one already exists.
1. Give it the repository directory and your current task state. Ask it to follow the startup steps below and report when the page is updated.
1. Tell it when your task state changes so it can update the page. When idle, wait for the next message.

### For each command

1. Before you do anything update the subagent on what you are about to do.
2. After you are done, update it again.

## Dashboard subagent

1. Run `aiattentiondashboard --status` as your first dashboard command on startup.
1. If a newer version is out, update the tool.
1. If the dashboard is down, run `aiattentiondashboard --start`. A successful response, including “already running,” completes server startup.
1. Use the page formatting and refresh instructions from `aiattentiondashboard --skill` to show the main agent's current task state. Update the page when the state changes.

Leave the server running while idle. Skip keepalive shells, sleeps, polling, and idle refreshes.
Investigate only if the user reports a problem or a required dashboard update fails during actual work.
A later sandbox status check alone is insufficient reason to restart the server.

This skill controls who runs startup and when the server stays running. Use `--skill` for page updates.
