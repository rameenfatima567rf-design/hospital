
// ======================================
// DOCTOR PORTAL AUTHENTICATION
// ======================================

export const isDoctorPortal = (req, res, next) => {

    if (!req.session.doctorPortal) {
        return res.redirect('/doctor/login');
    }

    next();
};


// ======================================
// INDIVIDUAL DOCTOR AUTHENTICATION
// ======================================

export const isDoctor = (req, res, next) => {

    if (!req.session.doctorPortal) {
        return res.redirect('/doctor/login');
    }

    if (!req.session.doctor) {
        return res.redirect('/doctor/doctors');
    }

    next();
};
