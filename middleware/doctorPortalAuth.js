
export const isDoctorPortal = (req, res, next) => {

    if (!req.session.doctorPortal) {
        return res.redirect('/doctor');
    }

    next();
};


export const isDoctor = (req, res, next) => {

    if (!req.session.doctorPortal) {
        return res.redirect('/doctor');
    }

    if (!req.session.doctor) {
        return res.redirect('/doctor/doctors');
    }

    next();
};
