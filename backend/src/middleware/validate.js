/**
 * Middleware to validate request body against a Zod schema.
 * Automatically sends a 400 response if validation fails.
 */
const validate = (schema) => (req, res, next) => {
    try {
        req.body = schema.parse(req.body);
        next();
    } catch (error) {
        if (error.name === 'ZodError') {
            return res.status(400).json({ 
                message: error.errors[0].message,
                errors: error.errors 
            });
        }
        next(error);
    }
};

module.exports = { validate };
