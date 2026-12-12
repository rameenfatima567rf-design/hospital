
export const isPatient = (req, res, next) => {
    if (!req.session.patient) {
        return res.redirect('/patient/login');
    }

    next();
};
