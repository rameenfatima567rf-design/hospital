
import Department from '../models/Department.js';

// ======================================
// ALL DEPARTMENTS
// ======================================

export const AllDepartments = async (req, res) => {
    try {
        const departments = await Department.find().sort({
            createdAt: -1
        });

        res.render('admin/departments', {
            departments,
            editDepartment: null,
            success: null,
            error: null
        });

    } catch (error) {
        console.log('Departments Error:', error);
        res.status(500).send('Unable to load departments');
    }
};


// ======================================
// ADD DEPARTMENT
// ======================================

export const AddDepartment = async (req, res) => {
    try {
        const { name, description, status } = req.body;

        await Department.create({
            name,
            description,
            status: status || 'Active'
        });

        res.redirect('/admin/departments');

    } catch (error) {
        console.log('Add Department Error:', error);

        const departments = await Department.find().sort({
            createdAt: -1
        });

        res.status(400).render('admin/departments', {
            departments,
            editDepartment: null,
            success: null,
            error: error.code === 11000
                ? 'Department already exists'
                : 'Unable to add department'
        });
    }
};


// ======================================
// EDIT DEPARTMENT PAGE
// ======================================

export const EditDepartment = async (req, res) => {
    try {
        const departments = await Department.find().sort({
            createdAt: -1
        });

        const editDepartment = await Department.findById(
            req.params.id
        );

        if (!editDepartment) {
            return res.redirect('/admin/departments');
        }

        res.render('admin/departments', {
            departments,
            editDepartment,
            success: null,
            error: null
        });

    } catch (error) {
        console.log('Edit Department Error:', error);
        res.redirect('/admin/departments');
    }
};


// ======================================
// UPDATE DEPARTMENT
// ======================================

export const UpdateDepartment = async (req, res) => {
    try {
        const { name, description, status } = req.body;

        await Department.findByIdAndUpdate(
            req.params.id,
            {
                name,
                description,
                status
            },
            {
                runValidators: true
            }
        );

        res.redirect('/admin/departments');

    } catch (error) {
        console.log('Update Department Error:', error);
        res.redirect('/admin/departments');
    }
};


// ======================================
// DELETE DEPARTMENT
// ======================================

export const DeleteDepartment = async (req, res) => {
    try {
        await Department.findByIdAndDelete(req.params.id);

        res.redirect('/admin/departments');

    } catch (error) {
        console.log('Delete Department Error:', error);
        res.redirect('/admin/departments');
    }
};
