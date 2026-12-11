# Language and script inventory

All profiles are pending independent expert review. New profiles and translation modes are experimental development, not certified language support.

The local catalog has 20 profiles: English UEB Grades 1 and 2, and 18 Indian-language/script profiles. Bundled table headers identify the selected languages; script variants are labeled explicitly. In particular, Kashmiri and Sindhi tables use Devanagari, and Manipuri uses the Bengali script. They do not imply Perso-Arabic Kashmiri/Sindhi or Meetei Mayek support. Urdu uses the upstream Pakistan Grade 1 table; appropriateness for a particular Indian publication needs review.

| Language | Selected bundled profile |
| --- | --- |
| Assamese | as-in-g1.utb |
| Bengali | bn.tbl |
| Gujarati | gu-in-g1.utb |
| Hindi | hi-in-g1.utb |
| Kannada | kn.tbl |
| Kashmiri, Devanagari | ks-in-g1.utb |
| Konkani, Devanagari | kok.ctb |
| Malayalam | ml-in-g1.utb |
| Manipuri, Bengali script | mn-in-g1.utb |
| Marathi | mr-in-g1.utb |
| Nepali | ne.ctb |
| Odia | or-in-g1.utb |
| Punjabi, Gurmukhi | pa.tbl |
| Sanskrit | sa-in-g1.utb |
| Sindhi, Devanagari | si-in-g1.utb (identified by its upstream header) |
| Tamil | ta-ta-g1.ctb |
| Telugu | te-in-g1.utb |
| Urdu | ur-pk-g1.utb |

Bodo, Dogri, Maithili and Santali are inventory gaps; no table is guessed by borrowing another language's alphabet. Additional script variants and Grade 2 rules require their own tables, fixtures and review. Back-translation uses the selected upstream rules and is inherently ambiguous; it is not a lossless reconstruction of the source.

Regression fixtures are in validation/fixtures.json. Review evidence belongs in validation/reviews.json with reviewer, standard, date, evidence URL and a checksum of independent fixtures. Passing software tests cannot set an approval automatically.
