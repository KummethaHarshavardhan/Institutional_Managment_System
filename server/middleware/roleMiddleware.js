
const roleMiddleware = (...allowedRoles) => {

    return (req, res, next) => {

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        const userRole = String(req.user.role || "").toLowerCase();

        const permittedRoles = allowedRoles.map(
            role => String(role).toLowerCase()
        );

        if (!permittedRoles.includes(userRole)) {
            return res.status(403).json({
                success: false,
                message: "You don't have permission to perform this action.",
                userRole,
                allowedRoles: permittedRoles
            });
        }

        next();
    };
};

export default roleMiddleware;
