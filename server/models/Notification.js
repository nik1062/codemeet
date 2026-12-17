const { createFirestoreModel, registerModelAlias } = require('./_firestoreModel');

const Notification = createFirestoreModel('notifications', {
  defaults: () => ({
    isRead: false
  }),
  refs: {
    user: 'User'
  }
});

registerModelAlias('Notification', Notification);

module.exports = Notification;
