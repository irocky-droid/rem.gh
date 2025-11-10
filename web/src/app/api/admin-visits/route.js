import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit')) || 50;
    const offset = parseInt(searchParams.get('offset')) || 0;
    const activeOnly = searchParams.get('activeOnly') === 'true';

    let query = `
      SELECT 
        av.*,
        ru.full_name,
        ru.email,
        ru.role
      FROM admin_visits av
      LEFT JOIN remittance_users ru ON av.user_id = ru.id
    `;
    
    let whereClause = [];
    let params = [];
    let paramCount = 0;

    if (activeOnly) {
      whereClause.push('av.logout_time IS NULL');
    }

    if (whereClause.length > 0) {
      query += ' WHERE ' + whereClause.join(' AND ');
    }

    query += ' ORDER BY av.login_time DESC';
    query += ` LIMIT $${++paramCount} OFFSET $${++paramCount}`;
    params.push(limit, offset);

    const visits = await sql(query, params);

    return Response.json({
      success: true,
      data: visits,
      total: visits.length
    });

  } catch (error) {
    console.error('Error fetching admin visits:', error);
    return Response.json(
      { success: false, error: 'Failed to fetch admin visits' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { user_id, ip_address, user_agent } = body;

    // Validate required fields
    if (!user_id) {
      return Response.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Create new admin visit record
    const result = await sql`
      INSERT INTO admin_visits (
        user_id,
        login_time,
        ip_address,
        user_agent,
        actions_performed
      ) VALUES (
        ${user_id},
        CURRENT_TIMESTAMP,
        ${ip_address || null},
        ${user_agent || null},
        0
      )
      RETURNING *
    `;

    return Response.json({
      success: true,
      data: result[0],
      message: 'Admin visit logged successfully'
    });

  } catch (error) {
    console.error('Error creating admin visit:', error);
    return Response.json(
      { success: false, error: 'Failed to log admin visit' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const { visit_id, logout_time, actions_performed } = body;

    if (!visit_id) {
      return Response.json(
        { success: false, error: 'Visit ID is required' },
        { status: 400 }
      );
    }

    let updates = [];
    let params = [];
    let paramCount = 0;

    if (logout_time !== undefined) {
      updates.push(`logout_time = $${++paramCount}`);
      params.push(logout_time || 'CURRENT_TIMESTAMP');
    }

    if (actions_performed !== undefined) {
      updates.push(`actions_performed = $${++paramCount}`);
      params.push(actions_performed);
    }

    if (updates.length === 0) {
      return Response.json(
        { success: false, error: 'No fields to update' },
        { status: 400 }
      );
    }

    params.push(visit_id);
    const query = `
      UPDATE admin_visits 
      SET ${updates.join(', ')}
      WHERE id = $${++paramCount}
      RETURNING *
    `;

    const result = await sql(query, params);

    if (result.length === 0) {
      return Response.json(
        { success: false, error: 'Visit not found' },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      data: result[0],
      message: 'Admin visit updated successfully'
    });

  } catch (error) {
    console.error('Error updating admin visit:', error);
    return Response.json(
      { success: false, error: 'Failed to update admin visit' },
      { status: 500 }
    );
  }
}