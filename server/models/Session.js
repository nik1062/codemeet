const { createFirestoreModel, registerModelAlias } = require('./_firestoreModel');

const Session = createFirestoreModel('sessions', {
  defaults: () => ({
    status: 'active',
    isDeleted: false,
    mode: 'Collaboration',
    rubrics: [],
    language: 'python',
    playbackSnapshots: [],
    playbackNotes: []
  }),
  refs: {
    createdBy: 'User',
    organization: 'Organization',
    question: 'Question'
  }
});

registerModelAlias('Session', Session);

module.exports = Session;
