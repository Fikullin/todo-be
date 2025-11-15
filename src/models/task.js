module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'Task',
    {
      id: {
        type: DataTypes.STRING,
        primaryKey: true,
        allowNull: false,
        defaultValue: () => String(Date.now()) + Math.floor(Math.random() * 1000),
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      project: {
        // store project id (string) to remain compatible with existing API
        type: DataTypes.STRING,
        allowNull: true,
      },
      due: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      done: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      tableName: 'tasks',
      timestamps: true,
    }
  );
};
