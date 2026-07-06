/* Copyright (C) 2020 Yusuf Usta.

Licensed under the  GPL-3.0 License;
you may not use this file except in compliance with the License.

WhatsAsena - Yusuf Usta
*/

const config = require('../../config');
const { DataTypes } = require('sequelize');

const GreetingsDB = config.DATABASE.define('Greeting', {
    chat: {
      type: DataTypes.STRING,
      allowNull: false
    },
    type: {
        type: DataTypes.STRING,
        allowNull: false
    },
    message: {
        type: DataTypes.TEXT,
        allowNull: false
    }
});

async function getMessage(jid = null, tip = 'welcome') {
    var Msg = await GreetingsDB.findOne({
        where: {
            chat: jid,
            type: tip
        }
    });

    if (!Msg) {
        return false;
    } else {
        return Msg.dataValues;
    }
}

async function setMessage(jid = null, tip = 'welcome', text = null) {
    var Msg = await GreetingsDB.findOne({
        where: {
            chat: jid,
            type: tip
        }
    });

    if (!Msg) {
        return await GreetingsDB.create({ chat: jid, type: tip, message:text });
    } else {
        return await Msg.update({ chat: jid, type: tip, message:text });
    }
}

async function deleteMessage(jid = null, tip = 'welcome') {
    var Msg = await GreetingsDB.findOne({
        where: {
            chat: jid,
            type: tip
        }
    });

    return await Msg.destroy();
}

module.exports = {
    GreetingsDB: GreetingsDB,
    getMessage: getMessage,
    setMessage: setMessage,
    deleteMessage: deleteMessage
};