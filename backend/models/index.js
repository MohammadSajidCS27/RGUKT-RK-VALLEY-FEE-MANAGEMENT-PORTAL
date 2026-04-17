const { sequelize } = require('../config/db');
const User = require('./User');
const Student = require('./Student');
const Fee = require('./Fee');
const FeeSettings = require('./FeeSettings');
const Payment = require('./Payment');
const Scholarship = require('./Scholarship');
const Query = require('./Query');
const Notification = require('./Notification');
const NotificationRecipient = require('./NotificationRecipient');

User.hasOne(Student, { as: 'student', foreignKey: 'user_id' });
Student.belongsTo(User, { as: 'user', foreignKey: 'user_id' });

Student.hasMany(Fee, { as: 'fees', foreignKey: 'student_id' });
Fee.belongsTo(Student, { as: 'student', foreignKey: 'student_id' });

Student.hasMany(Payment, { as: 'payments', foreignKey: 'student_id' });
Payment.belongsTo(Student, { as: 'student', foreignKey: 'student_id' });

Student.hasOne(Scholarship, { as: 'scholarship', foreignKey: 'student_id' });
Scholarship.belongsTo(Student, { as: 'student', foreignKey: 'student_id' });

User.hasMany(Query, { as: 'queries', foreignKey: 'user_id' });
Query.belongsTo(User, { as: 'user', foreignKey: 'user_id' });

User.hasMany(Notification, { as: 'sentNotifications', foreignKey: 'sender_id' });
Notification.belongsTo(User, { as: 'sender', foreignKey: 'sender_id' });

Notification.hasMany(NotificationRecipient, { as: 'recipients', foreignKey: 'notification_id' });
NotificationRecipient.belongsTo(Notification, { as: 'notification', foreignKey: 'notification_id' });

User.hasMany(NotificationRecipient, { as: 'notificationRecipients', foreignKey: 'user_id' });
NotificationRecipient.belongsTo(User, { as: 'user', foreignKey: 'user_id' });

module.exports = {
  sequelize,
  User,
  Student,
  Fee,
  FeeSettings,
  Payment,
  Scholarship,
  Query,
  Notification,
  NotificationRecipient,
};