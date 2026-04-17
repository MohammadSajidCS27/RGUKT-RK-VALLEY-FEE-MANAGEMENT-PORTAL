const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const FeeSettings = sequelize.define('FeeSettings', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
  },
  tuition_fee: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 50500,
  },
  hostel_fee_per_day: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 110,
  },
  working_days: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 200,
  },
}, {
  tableName: 'fee_settings',
  timestamps: true,
});

module.exports = FeeSettings;