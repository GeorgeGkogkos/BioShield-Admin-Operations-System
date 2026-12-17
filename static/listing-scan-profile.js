// Reviewed offline snapshot. No runtime network dependency.
export const listingScanProfile = {
  "schemaVersion": 1,
  "profileId": "bioshield-listings",
  "revision": 1,
  "purpose": "preview_only",
  "options": {
    "maxOriginalAgeDays": 7,
    "manualReviewRequired": true
  },
  "steps": [
    "source_permission_review",
    "verify_original_post",
    "match_service_and_area",
    "manual_review"
  ]
};
export const listingScanProfileOrigin = {
  "owner": "ex-miriad",
  "sourceCommit": "7ea8021673b755a1aef24bb827828f431f79c139",
  "sourcePath": "contracts/listing-scan/v1/bioshield-preview.json",
  "sourceSha256": "8ce1c869662a7093cbffe399a744a601bdaa10baa80cdceec1413b6b69487a1b"
};
