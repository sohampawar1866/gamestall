export const validate = (schema) => (req, res, next) => {
    try {
        const parsed = schema.parse({
            body: req.body || {},
            query: req.query || {},
            params: req.params || {}
        });

        // Replace the request payloads safely (Express 5 req.query is a getter only)
        req.body = parsed.body;

        const q = req.query || {};
        for (const k in q) delete q[k];
        Object.assign(q, parsed.query);

        const p = req.params || {};
        for (const k in p) delete p[k];
        Object.assign(p, parsed.params);

        next();
    } catch (err) {
        console.error("ZOD ERROR:", err);
        return res.status(400).json({
            error: 'Invalid input data',
            details: err.errors
        });
    }
};
