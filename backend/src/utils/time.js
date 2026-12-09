'use strict';

function toDateMs(value) {
  const ms = new Date(value).getTime();
  return Number.isFinite(ms) ? ms : null;
}

function addSeconds(isoDate, seconds) {
  return new Date(new Date(isoDate).getTime() + seconds * 1000).toISOString();
}

function differenceInSeconds(laterIso, earlierIso) {
  const later = toDateMs(laterIso);
  const earlier = toDateMs(earlierIso);
  if (later === null || earlier === null) return 0;
  return Math.max(0, Math.round((later - earlier) / 1000));
}

module.exports = { toDateMs, addSeconds, differenceInSeconds };
