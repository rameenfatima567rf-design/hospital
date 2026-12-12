
import OPD from '../models/OPD.js';

export const AllOPD = async (req, res) => {
    try {
        const allowedStatuses = [
            'Waiting',
            'In Consultation',
            'Completed',
            'Cancelled'
        ];

        const statusFilter = allowedStatuses.includes(req.query.status)
            ? req.query.status
            : '';

        const filter = statusFilter ? { status: statusFilter } : {};

        const today = new Date();
        const startOfDay = new Date(today);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(today);
        endOfDay.setHours(23, 59, 59, 999);

        const todayFilter = {
            $or: [
                {
                    tokenDate: {
                        $gte: startOfDay,
                        $lte: endOfDay
                    }
                },
                {
                    tokenDate: { $exists: false },
                    visitDate: {
                        $gte: startOfDay,
                        $lte: endOfDay
                    }
                }
            ]
        };

        const [
            opdRecords,
            totalOPDTokens,
            todayTokens,
            waitingPatients,
            inConsultation,
            completedVisits
        ] = await Promise.all([

            OPD.find(filter)
                .populate('patient')
                .populate({
                    path: 'doctor',
                    populate: {
                        path: 'user',
                        select: 'name email'
                    }
                })
                .populate('department')
                .sort({ createdAt: -1 }),

            OPD.countDocuments(),

            OPD.countDocuments(todayFilter),

            OPD.countDocuments({ status: 'Waiting' }),

            OPD.countDocuments({ status: 'In Consultation' }),

            OPD.countDocuments({ status: 'Completed' })

        ]);

        res.render('admin/opd', {
            admin: req.session.admin,
            opdRecords,
            totalOPDTokens,
            todayTokens,
            waitingPatients,
            inConsultation,
            completedVisits,
            statusFilter
        });

    } catch (error) {
        console.log('Admin OPD Error:', error);
        res.status(500).send('Unable to load OPD Management');
    }
};
