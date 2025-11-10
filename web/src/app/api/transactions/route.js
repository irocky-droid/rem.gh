import sql from "../utils/sql";

// Generate unique transaction reference
function generateTransactionReference() {
  const prefix = 'TXN';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `${prefix}${timestamp}${random}`;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit')) || 50;
    const offset = parseInt(searchParams.get('offset')) || 0;
    const search = searchParams.get('search');

    let query = 'SELECT * FROM transactions WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (status) {
      query += ` AND status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (search) {
      query += ` AND (
        reference ILIKE $${paramIndex} OR 
        sender_name ILIKE $${paramIndex} OR 
        recipient_name ILIKE $${paramIndex} OR
        sender_email ILIKE $${paramIndex}
      )`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    const transactions = await sql(query, params);

    return Response.json({
      success: true,
      data: transactions
    });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return Response.json(
      { success: false, error: 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      sender_name,
      sender_email,
      sender_phone,
      recipient_name,
      recipient_email,
      recipient_phone,
      amount,
      currency,
      destination_currency,
      notes
    } = body;

    if (!sender_name || !recipient_name || !amount || !currency || !destination_currency) {
      return Response.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get current exchange rate
    const [rate] = await sql`
      SELECT current_rate, fee FROM exchange_rates 
      WHERE from_currency = ${currency} 
      AND to_currency = ${destination_currency}
      AND is_active = true
    `;

    if (!rate) {
      return Response.json(
        { success: false, error: 'Exchange rate not found' },
        { status: 400 }
      );
    }

    const reference = generateTransactionReference();
    const exchangeRate = parseFloat(rate.current_rate);
    const fee = parseFloat(rate.fee);
    const amountNum = parseFloat(amount);
    const destinationAmount = amountNum * exchangeRate;
    const totalAmount = amountNum + fee;

    const [newTransaction] = await sql`
      INSERT INTO transactions (
        reference, sender_name, sender_email, sender_phone,
        recipient_name, recipient_email, recipient_phone,
        amount, currency, destination_amount, destination_currency,
        exchange_rate, fee, total_amount, notes
      )
      VALUES (
        ${reference}, ${sender_name}, ${sender_email}, ${sender_phone},
        ${recipient_name}, ${recipient_email}, ${recipient_phone},
        ${amountNum}, ${currency}, ${destinationAmount}, ${destination_currency},
        ${exchangeRate}, ${fee}, ${totalAmount}, ${notes}
      )
      RETURNING *
    `;

    return Response.json({
      success: true,
      data: newTransaction
    });
  } catch (error) {
    console.error('Error creating transaction:', error);
    return Response.json(
      { success: false, error: 'Failed to create transaction' },
      { status: 500 }
    );
  }
}