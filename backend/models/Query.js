const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Query = sequelize.define('Query', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('pending', 'answered'),
    allowNull: false,
    defaultValue: 'pending',
  },
  reply: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'queries',
  timestamps: true,
});

module.exports = Query;