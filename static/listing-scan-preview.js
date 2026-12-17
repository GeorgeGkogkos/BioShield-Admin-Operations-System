import { listingScanProfile } from './listing-scan-profile.js';

const steps = Object.freeze({
  source_permission_review: 'Έλεγχος δικαιώματος χρήσης της πηγής',
  verify_original_post: 'Επαλήθευση αρχικής ανάρτησης και ημερομηνίας',
  match_service_and_area: 'Έλεγχος υπηρεσίας και περιοχής',
  manual_review: 'Χειροκίνητος έλεγχος ευρήματος',
});
const order = Object.keys(steps);

function valid(profile) {
  const age = profile?.options?.maxOriginalAgeDays;
  return profile?.schemaVersion === 1 && profile.profileId === 'bioshield-listings'
    && Number.isInteger(profile.revision) && profile.revision > 0
    && profile.purpose === 'preview_only'
    && profile.options?.manualReviewRequired === true && Number.isInteger(age)
    && age > 0 && age <= 7 && Array.isArray(profile.steps)
    && profile.steps.length === order.length
    && order.every((step, index) => profile.steps[index] === step);
}

export function listingScanPreviewMarkup(escape, profile = listingScanProfile) {
  const start = '<section class="bio-overview-recent" aria-labelledby="bio-listing-preview-title">'
    + '<h2 id="bio-listing-preview-title">Ροή σάρωσης αγγελιών</h2>';
  if (!valid(profile)) {
    return start + '<p class="bio-note">Η προεπισκόπηση ροής δεν είναι διαθέσιμη. '
      + 'Δεν εκτελείται σάρωση.</p></section>';
  }
  return start
    + '<p class="bio-muted">Προεπισκόπηση από ex-miriad · έκδοση ' + escape(profile.revision)
    + ' · αρχική δημοσίευση έως ' + escape(profile.options.maxOriginalAgeDays) + ' ημερών.</p>'
    + '<ol>' + profile.steps.map(step => '<li>' + escape(steps[step]) + '</li>').join('') + '</ol>'
    + '<p class="bio-note">Η προεπισκόπηση δεν ξεκινά σάρωση, δεν καταχωρίζει αγγελίες '
    + 'και δεν στέλνει μηνύματα.</p></section>';
}
