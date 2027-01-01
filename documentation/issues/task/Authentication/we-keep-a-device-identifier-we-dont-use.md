---
status: backlog
severity: medium
labels: Authentication,task
code:
  - web-application/client/lib/hooks/useDevice.js
  - web-application/server/controllers/DeviceController.js
---

## We Keep a Device Identifier We Don't Use

Once someone logs in, `useDevice()` sends what `Device.getId()` and
`Device.getInfo()` return to `PATCH /device`, and the server keeps it in their
session. `getId()`'s `identifier` is a lasting ID for the device. Nothing reads
it.

We shouldn't keep something that can identify someone's device without a use for
it.

Possible fix: don't call `getId()`, and take `identifier` out of what
`PATCH /device` accepts. Check which of the rest of it we use, and check what
the Privacy Statement says we collect.
