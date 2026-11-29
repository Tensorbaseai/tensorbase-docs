---
title: Computer use
description: Drive a desktop with mouse, keyboard and screenshots, the way a person would.
---

`act` runs a list of actions in order, on a [desktop](/agents/desktops/), and stops at the first
failure. It wakes a sleeping desktop first.

```python
result = desk.act([
    {"type": "browser_open", "url": "https://news.ycombinator.com"},
    {"type": "wait", "seconds": 2},
    {"type": "click", "x": 120, "y": 88},
    {"type": "type", "text": "agents"},
    {"type": "key", "key": "Return"},
], screenshot=True)

result["screenshot"]        # PNG bytes, taken after the last action
```

## Actions

| `type` | Fields | Does |
| --- | --- | --- |
| `click`, `double_click`, `right_click` | `x`, `y` | Clicks at a point |
| `move` | `x`, `y` | Moves the pointer |
| `drag` | `x`, `y`, `x2`, `y2` | Drags from one point to another |
| `scroll` | `direction` (`up`, `down`, `left`, `right`), `amount`, optional `x`, `y` | Wheel clicks |
| `type` | `text` | Types text (up to 100,000 characters) |
| `key` | `key` | Presses a key or chord, such as `Return`, `ctrl+l` or `ctrl+shift+t` |
| `wait` | `seconds` | Waits, up to 30 seconds |
| `browser_open` | `url` | Opens the URL in Chrome |

Coordinates are screen pixels from the top-left corner, at the desktop's screen size (default
1280×800).

## Screenshots

```python
png = desk.screenshot()            # full size
thumb = desk.screenshot(width=320) # scaled, keeping the aspect ratio
```

## Observe and act

```python
import tensorbase as tb

desk = tb.Desktop.create(name="research")
try:
    desk.act([{"type": "browser_open", "url": "https://example.com"}])
    png = desk.screenshot()
    with open("screen.png", "wb") as image:
        image.write(png)
finally:
    desk.delete()
```

A computer-use agent can inspect the screenshot, choose an action, and repeat. Validate actions
before executing them, especially when they can submit forms or change data. The desktop keeps
running until it sleeps or is deleted; sleeping preserves its session and stops compute billing.
Use `desk.live_url()` for a view-only stream or `desk.live_url(control=True)` to take control.

## Other ways in

| Need | Use |
| --- | --- |
| Precise browser automation | `desk.cdp_url()` with Playwright or Puppeteer |
| Shell commands | `desk.exec("…")` |
| A terminal in the browser | A `terminal` stream ticket: `POST /v1/desktops/{id}/tickets` with `{"kind": "terminal"}` |
