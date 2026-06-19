const { Joi } = require('express-validation');

const withdrawalSchema = {
    body: Joi.object({
        userId: Joi.string().required(),
        amount: Joi.number().positive().required(),
        destination: Joi.string().required(),
    })
};

module.exports = { withdrawalSchema };