import sql from "../../utils/sql";

export async function GET(request, { params }) {
  try {
    const { id } = params;

    const [transaction] = await sql`
      SELECT * FROM transactions WHERE id = ${id}
    `;

    if (!transaction) {
      return Response.json(
        { success: false, error: 'Transaction not found' },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      data: transaction
    });
  } catch (error) {
    console.error('Error fetching transaction:', error);
    return Response.json(
      { success: false, error: 'Failed to fetch transaction' },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { status, notes } = body;

    if (!status) {
      return Response.json(
        { success: false, error: 'Status is required' },
        { status: 400 }
      );
    }

    const validStatuses = ['pending', 'processing', 'completed', 'failed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return Response.json(
        { success: false, error: 'Invalid status' },
        { status: 400 }
      );
    }

    let updateQuery = `
      UPDATE transactions 
      SET status = $1, updated_at = CURRENT_TIMESTAMP
    `;
    const params_list = [status];
    let paramIndex = 2;

    if (notes !== undefined) {
      updateQuery += `, notes = $${paramIndex}`;
      params_list.push(notes);
      paramIndex++;
    }

    if (status === 'completed') {
      updateQuery += `, completed_at = CURRENT_TIMESTAMP`;
    }

    updateQuery += ` WHERE id = $${paramIndex} RETURNING *`;
    params_list.push(id);

    const [updatedTransaction] = await sql(updateQuery, params_list);

    if (!updatedTransaction) {
      return Response.json(
        { success: false, error: 'Transaction not found' },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      data: updatedTransaction
    });
  } catch (error) {
    console.error('Error updating transaction:', error);
    return Response.json(
      { success: false, error: 'Failed to update transaction' },
      { status: 500 }
    );
  }
}