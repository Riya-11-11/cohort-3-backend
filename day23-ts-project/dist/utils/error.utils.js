export function asyncHandler(controller) {
    return function (req, res, next) {
        try {
            controller(req, res, next);
        }
        catch (error) {
            res.status(500).json({
                error: "Internal Server Error! ",
            });
        }
    };
}
