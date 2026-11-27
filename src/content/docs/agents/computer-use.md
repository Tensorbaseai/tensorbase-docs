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

## A minimal agent loop

```python
import base64, json, anthropic, tensorbase as tb

desk = tb.Desktop.create(name="shopper")
client = anthropic.Anthropic()

png = desk.screenshot()
for step in range(20):
    reply = client.messages.create(
        model="claude-sonnet-5-5",
        max_tokens=1024,
        messages=[{"role": "user", "content": [
            {"type": "text", "text": "Find the cheapest USB-C cable. Reply with one JSON action, or DONE."},
            {"type": "image", "source": {"type": "base64", "media_type": "image/png", "data": base64.b64encode(png).decode()}},
        ]}],
    )
    text = reply.content[0].text.strip()
    if text == "DONE":
        break
    png = desk.act([json.loads(text)], screenshot=True)["screenshot"]
```

Watch it work with `desk.live_url()` or in the console, and take over with `live_url(control=True)`.

## Other ways in

| Need | Use |
| --- | --- |
| Precise browser automation | `desk.cdp_url()` with Playwright or Puppeteer |
| Shell commands | `desk.exec("…")` |
| A terminal in the browser | A `terminal` stream ticket: `POST /v1/desktops/{id}/tickets` with `{"kind": "terminal"}` |
