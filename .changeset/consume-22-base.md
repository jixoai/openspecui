---
'@openspecui/app': patch
'@openspecui/browser-translator': patch
'openspecui': patch
'@openspecui/core': patch
'@openspecui/local-ct2-translator': patch
'@openspecui/local-llama-translator': patch
'@openspecui/local-translator': patch
'@openspecui/openai-completion-translator': patch
'@openspecui/search': patch
'@openspecui/server': patch
'@openspecui/web': patch
'@openspecui/website': patch
---

Consume the 22.0.0 base version without a release so the pending major changeset
publishes OpenSpecUI as 23.0.0. The line number encodes the admitted CLI
major+minor (`2.3 -> 23`), not the next major after 17, so the fixed group needs
the 22 base the same way the v11 line consumed a 10 base.
