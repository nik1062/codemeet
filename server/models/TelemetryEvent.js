const { createFirestoreModel, registerModelAlias } = require('./_firestoreModel');

const TelemetryEvent = createFirestoreModel('telemetry_events', {
  defaults: () => ({
    events: [],
    eventCount: 0,
    analyzerVersion: 1
  })
});

registerModelAlias('TelemetryEvent', TelemetryEvent);

module.exports = TelemetryEvent;
