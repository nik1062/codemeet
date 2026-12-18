const { createFirestoreModel, registerModelAlias } = require('./_firestoreModel');

const Question = createFirestoreModel('questions', {
  defaults: () => ({
    starterCode: '',
    testCases: [],
    isPublic: true
  }),
  refs: {
    createdBy: 'User',
    organization: 'Organization'
  }
});

registerModelAlias('Question', Question);

module.exports = Question;
