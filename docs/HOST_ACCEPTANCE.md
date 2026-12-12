# Word host and tactile acceptance handoff

Human/device validation is deferred by the user. Automated browser tests use an explicit Office.js double; they do not certify Word web, Mac, iPad or a screen reader. The historical Windows Word 16.0.20625.20174 check belongs to v1.0.0 and must not be reused as native evidence for a newer version.

For each native host, record release/commit, OS, Word build, installation route, tester/date and actual observations. Keep NOT RUN, PASS and FAIL distinct.

| Host | Installation | Required acceptance | Current evidence |
| --- | --- | --- | --- |
| Windows Word | ZIP installer or administrator deployment | English append; Hindi and Tamil explicit replacement; multiline/blank paragraphs; changed-selection refusal; uninstall | Historical v1.0.0 English append only; newer native checks NOT RUN |
| Word web | Upload manifest and administrator deployment separately | Same editing/selection flows, reload/reopen, deployment permissions | NOT RUN |
| Word Mac | Sideload supported manifest | Same flows; compatible Braille font; insertion/selection offsets | NOT RUN |
| Word iPad | Supported deployment route | Same flows; touch/focus and compatible font | NOT RUN |
| Screen readers | Record reader, version and host | Task-pane/ribbon discovery, labels, language selection, source/output reading, live status, keyboard-only insertion/cancel and focus after errors | NOT RUN |

Use short public test passages. Never post private translation drafts or documents as issue evidence. Test append first and confirm source text is unchanged. For replacement, check the explicit option, verify only the intended selection changed, and exercise Undo. Change the Word selection after preview: insertion must refuse until the source is read again.

For embossers, follow [independent-review handoff](INDEPENDENT_REVIEW.md): identify standard/profile, paper/cell dimensions, driver/display mapping, model/firmware, duplex setting, source/output checksums and qualified reader observations. Inspect wrapping, word splits, page numbers, blank rows, explicit page breaks and tactile readability. Software layout and XML checks do not replace this test.
