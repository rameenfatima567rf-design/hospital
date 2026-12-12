
export const isAdmin = (req, res, next) => {

    if (!req.session.admin || req.session.admin.role !== 'admin') {
        return res.redirect('/admin/login');
    }

    next();
};
