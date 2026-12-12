
export const isPharmacy = (req, res, next) => {

    if (!req.session.pharmacy) {
        return res.redirect('/medical/login');
    }

    next();
};
