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
        // 1. Critical Equipment (health < 30%)
        const { count: criticalCount, error: criticalError } = await supabase
            .from('equipment')
            .select('*', { count: 'exact', head: true })
            .lt('health_percentage', 30);

        if (criticalError) {
            console.error('❌ Critical Equipment Query Error:', criticalError);
        } else {
            console.log('✅ Critical Equipment Count:', criticalCount);
        }

        // 2. Technician Load - Calculate average workload
        const { data: technicians, error: techError } = await supabase
            .from('technicians')
            .select('workload_percentage')
            .eq('status', 'Active');

        if (techError) {
            console.error('❌ Technician Load Query Error:', techError);
        } else {
            console.log('✅ Technicians fetched:', technicians?.length || 0);
        }

        let technicianLoad = '0%';
        if (technicians && technicians.length > 0) {
            const avgLoad = Math.round(
                technicians.reduce((sum, tech) => sum + (tech.workload_percentage || 0), 0) / technicians.length
            );
            technicianLoad = `${avgLoad}%`;
            console.log('✅ Calculated Technician Load:', technicianLoad);
        }

        // 3. Open Requests - Pending count
        const { count: pendingCount, error: pendingError } = await supabase
            .from('maintenance_requests')
            .select('*', { count: 'exact', head: true })
            .in('stage', ['New Request', 'Pending']);

        if (pendingError) {
            console.error('❌ Pending Requests Query Error:', pendingError);
        } else {
            console.log('✅ Pending Requests Count:', pendingCount);
        }

        // 4. Overdue Requests - Scheduled before today and not completed
        const today = new Date().toISOString().split('T')[0];
        console.log('📅 Today\'s date for comparison:', today);

        const { count: overdueCount, error: overdueError } = await supabase
            .from('maintenance_requests')
            .select('*', { count: 'exact', head: true })
            .lt('scheduled_date', today)
            .neq('stage', 'Completed')
            .neq('stage', 'Cancelled')
            .not('scheduled_date', 'is', null);

        if (overdueError) {
            console.error('❌ Overdue Requests Query Error:', overdueError);
        } else {
            console.log('✅ Overdue Requests Count:', overdueCount);
        }

        // Check if there are any errors
        if (criticalError || pendingError || overdueError || techError) {
            console.warn('⚠️ Some queries failed, returning partial/fallback data');
            console.log('Errors:', { criticalError, pendingError, overdueError, techError });
        }

        return {
            criticalEquipment: {
                count: criticalCount || 0,
                subtitle: '(Health < 30%)'
            },
            technicianLoad: {
                percentage: technicianLoad,
                subtitle: '(Assign Carefully)'
            },
            openRequests: {
                pending: pendingCount || 0,
                overdue: overdueCount || 0
            }
        };
    } catch (error) {
        console.error('❌ getStatusData Exception:', error);
        console.warn('Using fallback mock data due to error:', error);
    }

    // Fallback mock data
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

// =============================================
// TEAM MANAGEMENT FUNCTIONS
// =============================================

export const createTeam = async (teamData) => {
    const cleanData = {
        name: teamData.name,
        description: teamData.description || null,
        lead_technician: teamData.lead_technician || null
    };

    console.log('🔍 Creating team with data:', cleanData);

    const { data, error } = await supabase
        .from('teams')
        .insert([cleanData])
        .select();

    if (error) {
        console.error('❌ Supabase Insert Error:', error);
        throw error;
    }

    console.log('✅ Team created successfully:', data);
    return { success: true, data };
};

export const updateTeam = async (id, teamData) => {
    const cleanData = {
        name: teamData.name,
        description: teamData.description || null,
        lead_technician: teamData.lead_technician || null
    };

    const { data, error } = await supabase
        .from('teams')
        .update(cleanData)
        .eq('id', id)
        .select();

    if (error) throw error;
    return { success: true, data };
};

export const deleteTeam = async (id) => {
    const { data, error } = await supabase.from('teams').delete().eq('id', id);
    if (error) throw error;
    return { success: true };
};

// =============================================
// WORK CENTERS MANAGEMENT FUNCTIONS
// =============================================

export const getWorkCenters = async () => {
    try {
        const { data, error } = await supabase
            .from('work_centers')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error fetching work centers:', error);
        return [];
    }
};

export const createWorkCenter = async (workCenterData) => {
    const cleanData = {
        name: workCenterData.name,
        code: workCenterData.code,
        tag: workCenterData.tag || null,
        alternative_workcenters: workCenterData.alternative_workcenters || null,
        cost_per_hour: parseFloat(workCenterData.cost_per_hour) || 1.0,
        capacity_hours_per_day: parseInt(workCenterData.capacity_hours_per_day) || 8,
        time_efficiency_percentage: parseInt(workCenterData.time_efficiency_percentage) || 100,
        oee_target_percentage: parseFloat(workCenterData.oee_target_percentage) || 0,
        active: workCenterData.active !== undefined ? workCenterData.active : true
    };

    console.log('🔍 Creating work center with data:', cleanData);

    const { data, error } = await supabase
        .from('work_centers')
        .insert([cleanData])
        .select();

    if (error) {
        console.error('❌ Supabase Insert Error:', error);
        throw error;
    }

    console.log('✅ Work center created successfully:', data);
    return { success: true, data };
};

export const updateWorkCenter = async (id, workCenterData) => {
    const cleanData = {
        name: workCenterData.name,
        code: workCenterData.code,
        tag: workCenterData.tag || null,
        alternative_workcenters: workCenterData.alternative_workcenters || null,
        cost_per_hour: parseFloat(workCenterData.cost_per_hour) || 1.0,
        capacity_hours_per_day: parseInt(workCenterData.capacity_hours_per_day) || 8,
        time_efficiency_percentage: parseInt(workCenterData.time_efficiency_percentage) || 100,
        oee_target_percentage: parseFloat(workCenterData.oee_target_percentage) || 0,
        active: workCenterData.active !== undefined ? workCenterData.active : true
    };

    const { data, error } = await supabase
        .from('work_centers')
        .update(cleanData)
        .eq('id', id)
        .select();

    if (error) throw error;
    return { success: true, data };
};

export const deleteWorkCenter = async (id) => {
    const { data, error } = await supabase.from('work_centers').delete().eq('id', id);
    if (error) throw error;
    return { success: true };
};
