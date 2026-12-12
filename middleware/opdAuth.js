// ======================================
// OPD AUTHENTICATION
// ======================================

export const isOPD = (req, res, next) => {

    if (!req.session.opd) {
        return res.redirect('/opd/login');
    }

    next();

};