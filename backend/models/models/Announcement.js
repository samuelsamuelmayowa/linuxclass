const { DataTypes } = require("sequelize");
const { sequelize } = require("../db");

const Announcement = sequelize.define(
  "Announcement",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    type: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    image_url: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    action_url: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    action_label: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    bg_gradient: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    priority: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },

    starts_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    ends_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: "announcements",
    timestamps: true,
    underscored: true, // matches your Franchise model style
  }
);

module.exports = Announcement;