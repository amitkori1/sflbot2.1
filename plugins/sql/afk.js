/* Codded by @phaticusthiccy
Telegram: t.me/phaticusthiccy
Instagram: www.instagram.com/kyrie.baran
*/

const config = require('../../config');
const { DataTypes } = require('sequelize');

const AFKDB = config.DATABASE.define('AFK', {
    message: {
        type: DataTypes.STRING,
        allowNull: false
    }
});

async function getStatus(status) {
    var Msg = await AFKDB.findAll({
        where: {
            message: status
        }
    });

    if (Msg.length < 1) {
        return false;
    } else {
        if (Msg[0].dataValues.message == 'afk') {
            return true;
        } else {
            return false;
        }
    }
}

async function setStatus(setAFK) {
    var Msg = await AFKDB.findAll({
        where: {
            message: setAFK
        }
    });

    if (Msg.length < 1) {
        return await AFKDB.create({ message: setAFK });
    } else {
        return await Msg[0].update({ message: setAFK });
    }
}


module.exports = {
    AFKDB: AFKDB,
    getStatus: getStatus,
    setStatus: setStatus
};
