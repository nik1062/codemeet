const { createFirestoreModel, registerModelAlias } = require('./_firestoreModel');

const Organization = createFirestoreModel('organizations', {
  defaults: () => ({
    description: '',
    inviteCode: Math.random().toString(36).substring(2, 10).toUpperCase(),
    members: []
  }),
  refs: {
    owner: 'User'
  }
});

registerModelAlias('Organization', Organization);

module.exports = Organization;
