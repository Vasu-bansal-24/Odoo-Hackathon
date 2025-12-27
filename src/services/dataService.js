import { supabase } from '../config/supabase';

// Explicit connection check
export const checkConnection = async () => {
    try {
        console.log('Testing Supabase Connection...');
        const { data, error } = await supabase.from('teams').select('count', { count: 'exact', head: true });

        if (error) {
            console.error('Supabase Connection Error:', error);
            return { success: false, error };
        }

        console.log('Supabase Connection Successful!');
        return { success: true };
    } catch (err) {
        console.error('Supabase Connection Exception:', err);
        return { success: false, error: err };
    }
};

export const getTeams = async () => {
    try {
        const { data, error } = await supabase.from('teams').select('*');
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error fetching teams:', error);
        return [];
    }
};

export const getEquipmentList = async () => {
    try {
        const { data, error } = await supabase.from('equipment').select('id, name, category');
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error fetching equipment list:', error);
        return [];
    }
};

export const getTechnicians = async () => {
    try {
        const { data, error } = await supabase.from('technicians').select('id, name');
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error fetching technicians:', error);
        return []; // Return empty if error or table missing
    }
};

export const getActivities = async () => {
    try {
        const { data, error } = await supabase
            .from('maintenance_requests')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    } catch (error) {
        console.warn('Supabase error, returning empty list:', error);
        return [];
    }
};

export const getStatusData = async () => {
    try {
        // Critical Equipment
        const { count: criticalCount, error: criticalError } = await supabase
            .from('equipment')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'Maintenance');

        // Open Requests
        const { count: pendingCount, error: pendingError } = await supabase
            .from('maintenance_requests')
            .select('*', { count: 'exact', head: true })
            .eq('stage', 'New');

        if (!criticalError && !pendingError) {
            return {
                criticalEquipment: {
                    count: criticalCount || 0,
                    subtitle: '(Health < 30%)'
                },
                technicianLoad: {
                    percentage: '85%', // Mock for now
                    subtitle: '(Assign Carefully)'
                },
                openRequests: {
                    pending: pendingCount || 0,
                    overdue: 3 // Mock
                }
            };
        }
    } catch (error) {
        console.warn('Using mock status data due to error:', error);
    }

    return {
        criticalEquipment: {
            count: 0,
            subtitle: '(Health < 30%)'
        },
        technicianLoad: {
            percentage: '0%',
            subtitle: '(Assign Carefully)'
        },
        openRequests: {
            pending: 0,
            overdue: 0
        }
    };
};

export const createEquipment = async (equipmentData) => {
    // Map form data to schema columns
    const cleanData = {
        name: equipmentData.name,
        category: equipmentData.category,
        company: equipmentData.company,
        used_by: equipmentData.employee || null,
        location: equipmentData.location || null,
        description: equipmentData.description || null,
        status: 'Active', // Default status (matches DB constraint)
        health_percentage: 100, // New equipment starts at 100% health
        purchase_date: equipmentData.assignedDate || null
    };

    const { data, error } = await supabase.from('equipment').insert([cleanData]).select();
    if (error) throw error;
    return { success: true, data };
};

export const createActivity = async (activityData) => {
    // Only include core fields that definitely exist in the maintenance_requests table
    const cleanData = {
        subject: activityData.subject,
        description: activityData.description || null,
        equipment_id: activityData.equipment_id || null,
        technician_id: activityData.technician_id || null,
        stage: 'New Request',
        priority: activityData.priority || 'Normal',
        scheduled_date: activityData.scheduled_date || null,
        duration_hours: activityData.duration_hours || null
    };

    console.log('🔍 Creating activity with data:', cleanData);

    const { data, error } = await supabase
        .from('maintenance_requests')
        .insert([cleanData]);

    if (error) {
        console.error('❌ Supabase Insert Error:', error);
        console.error('Error details:', JSON.stringify(error, null, 2));
        throw error;
    }

    console.log('✅ Activity created successfully:', data);
    return { success: true, data };
};

export const updateActivity = async (id, activityData) => {
    const { data, error } = await supabase.from('maintenance_requests').update(activityData).eq('id', id);
    if (error) throw error;
    return { success: true };
};

export const deleteActivity = async (id) => {
    const { data, error } = await supabase.from('maintenance_requests').delete().eq('id', id);
    if (error) throw error;
    return { success: true };
};
