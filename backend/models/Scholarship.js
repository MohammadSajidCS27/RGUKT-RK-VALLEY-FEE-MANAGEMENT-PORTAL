const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Scholarship = sequelize.define('Scholarship', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  student_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'students',
      key: 'id',
    },
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 1,
  },
  scholarship_type: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  scholarship_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0,
  },
}, {
  tableName: 'scholarships',
  timestamps: true,
});

module.exports = Scholarship;