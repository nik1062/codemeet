const { createFirestoreModel, registerModelAlias } = require('./_firestoreModel');

const Report = createFirestoreModel('reports', {
  defaults: () => ({
    telemetry: [],
    plagiarism: {
      overallSimilarity: 0,
      riskLevel: 'low',
      sourcesChecked: 0,
      flaggedSections: []
    },
    keyTimelineMoments: []
  }),
  refs: {
    sessionId: 'Session'
  }
});

registerModelAlias('Report', Report);

module.exports = Report;
