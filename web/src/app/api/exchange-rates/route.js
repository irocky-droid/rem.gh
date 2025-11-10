import sql from "../utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const fromCurrency = searchParams.get('from');
    const toCurrency = searchParams.get('to');

    let query = 'SELECT * FROM exchange_rates WHERE is_active = true';
    const params = [];
    let paramIndex = 1;

    if (fromCurrency) {
      query += ` AND from_currency = $${paramIndex}`;
      params.push(fromCurrency);
      paramIndex++;
    }

    if (toCurrency) {
      query += ` AND to_currency = $${paramIndex}`;
      params.push(toCurrency);
      paramIndex++;
    }

    query += ' ORDER BY from_currency, to_currency';

    const rates = await sql(query, params);

    return Response.json({
      success: true,
      data: rates
    });
  } catch (error) {
    console.error('Error fetching exchange rates:', error);
    return Response.json(
      { success: false, error: 'Failed to fetch exchange rates' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { 
      from_currency, 
      to_currency, 
      current_rate, 
      fee = 0,
      is_active = true 
    } = body;

    if (!from_currency || !to_currency || !current_rate) {
      return Response.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const [newRate] = await sql`
      INSERT INTO exchange_rates (from_currency, to_currency, current_rate, fee, is_active)
      VALUES (${from_currency}, ${to_currency}, ${current_rate}, ${fee}, ${is_active})
      ON CONFLICT (from_currency, to_currency)
      DO UPDATE SET 
        previous_rate = exchange_rates.current_rate,
        current_rate = EXCLUDED.current_rate,
        fee = EXCLUDED.fee,
        change_percent = ROUND(((EXCLUDED.current_rate - exchange_rates.current_rate) / exchange_rates.current_rate * 100)::numeric, 2),
        last_updated = CURRENT_TIMESTAMP,
        is_active = EXCLUDED.is_active
      RETURNING *
    `;

    return Response.json({
      success: true,
      data: newRate
    });
  } catch (error) {
    console.error('Error creating/updating exchange rate:', error);
    return Response.json(
      { success: false, error: 'Failed to create/update exchange rate' },
      { status: 500 }
    );
  }
}