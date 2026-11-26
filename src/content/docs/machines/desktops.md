---
title: Desktops
description: A Linux desktop per agent, with a computer-use API, a live view and sleep when idle.
---

A desktop is a Debian desktop with Chrome, a terminal, Node.js and a persistent home folder,
running in a Firecracker microVM. Agents drive it with the computer-use API; people watch it live
in the console and can take control.

```python
import tensorbase as tb

desk = tb.Desktop.create(name="research",
                         look={"display_name": "Research agent", "color": "#7c5cff"})

desk.act([
    {"type": "browser_open", "url": "https://arxiv.org/list/cs.AI/recent"},
    {"type": "click", "x": 412, "y": 338},
    {"type": "key", "key": "ctrl+l"},
])
png = desk.screenshot()
```

## Actions

| `type` | Fields | Does |
| --- | --- | --- |
| `click`, `double_click`, `right_click` | `x`, `y` | Clicks at a point |
| `move` | `x`, `y` | Moves the pointer |
| `drag` | `x`, `y`, `x2`, `y2` | Drags from one point to another |
| `scroll` | `direction`, `amount`, optional `x`, `y` | Wheel clicks |
| `type` | `text` | Types text |
| `key` | `key` | Presses a chord such as `ctrl+l` |
| `wait` | `seconds` | Waits up to 30 s |
| `browser_open` | `url` | Opens Chrome at the URL |

Actions run in order and stop at the first failure. `desk.act(actions, screenshot=True)` also
returns a screenshot taken after the last action.

## More than pixels

```python
desk.exec("ls ~/Downloads").stdout       # shell commands
cdp = desk.cdp_url()                     # Chrome DevTools Protocol, for Playwright or Puppeteer
viewer = desk.live_url()                 # one-time noVNC WebSocket URL, view-only
```

`cdp_url()` and `live_url()` return one-time URLs that expire after 60 seconds.

## Sleep and wake

A desktop sleeps after `idle_timeout` seconds (default 600) with no API calls and no viewers:
its memory is snapshotted and billing stops. The next call wakes it with every window still open.
`desk.sleep()` and `desk.wake()` do it by hand.

Every action, from the agent or a person, appears in the desktop's activity log in the console.
