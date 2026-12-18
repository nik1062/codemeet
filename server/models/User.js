const bcrypt = require('bcryptjs');
const { createFirestoreModel, registerModelAlias } = require('./_firestoreModel');

const User = createFirestoreModel('users', {
  defaults: () => ({
    role: 'candidate',
    bio: '',
    authProvider: 'password'
  }),
  methods: {
    async comparePassword(candidatePassword) {
      if (!this.password) return false;
      return bcrypt.compare(candidatePassword, this.password);
    }
  },
  beforeSave: async (payload, existing) => {
    if (payload.password && (!existing || payload.password !== existing.password)) {
      if (!String(payload.password).startsWith('$2')) {
        const salt = await bcrypt.genSalt(10);
        payload.password = await bcrypt.hash(payload.password, salt);
      }
    }
  }
});

registerModelAlias('User', User);

module.exports = User;
