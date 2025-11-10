import sql from "../../utils/sql";

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      transaction_id,
      print_method, // 'usb' or 'bluetooth'
      printer_name,
      printed_by = 1 // Default admin user ID
    } = body;

    if (!transaction_id || !print_method) {
      return Response.json(
        { success: false, error: 'Transaction ID and print method are required' },
        { status: 400 }
      );
    }

    if (!['usb', 'bluetooth'].includes(print_method)) {
      return Response.json(
        { success: false, error: 'Print method must be usb or bluetooth' },
        { status: 400 }
      );
    }

    // Verify transaction exists
    const [transaction] = await sql`
      SELECT * FROM transactions WHERE id = ${transaction_id}
    `;

    if (!transaction) {
      return Response.json(
        { success: false, error: 'Transaction not found' },
        { status: 404 }
      );
    }

    // Log the print request
    const [printLog] = await sql`
      INSERT INTO receipt_prints (transaction_id, printed_by, print_method, printer_name)
      VALUES (${transaction_id}, ${printed_by}, ${print_method}, ${printer_name})
      RETURNING *
    `;

    // Generate ESC/POS commands for receipt printing
    const receiptData = generateESCPOSReceipt(transaction);

    return Response.json({
      success: true,
      data: {
        print_log: printLog,
        receipt_data: receiptData,
        esc_pos_commands: generateESCPOSCommands(transaction)
      }
    });
  } catch (error) {
    console.error('Error processing print request:', error);
    return Response.json(
      { success: false, error: 'Failed to process print request' },
      { status: 500 }
    );
  }
}

function generateESCPOSReceipt(transaction) {
  const currentDate = new Date().toLocaleString();
  
  return {
    header: 'REMITTANCE RECEIPT',
    transaction_ref: transaction.reference,
    date: currentDate,
    sender: transaction.sender_name,
    recipient: transaction.recipient_name,
    amount: `${transaction.currency} ${transaction.amount}`,
    destination_amount: `${transaction.destination_currency} ${transaction.destination_amount}`,
    exchange_rate: transaction.exchange_rate,
    fee: `$${transaction.fee}`,
    total: `${transaction.currency} ${transaction.total_amount}`,
    status: transaction.status.toUpperCase()
  };
}

function generateESCPOSCommands(transaction) {
  // Basic ESC/POS commands for receipt printing
  const ESC = '\x1B';
  const commands = [];
  
  // Initialize printer
  commands.push(`${ESC}@`);
  
  // Set alignment center
  commands.push(`${ESC}a1`);
  
  // Bold on
  commands.push(`${ESC}E1`);
  commands.push('REMITTANCE RECEIPT\n');
  
  // Bold off
  commands.push(`${ESC}E0`);
  
  // Set alignment left
  commands.push(`${ESC}a0`);
  
  commands.push(`Reference: ${transaction.reference}\n`);
  commands.push(`Date: ${new Date().toLocaleString()}\n`);
  commands.push('--------------------------------\n');
  commands.push(`From: ${transaction.sender_name}\n`);
  commands.push(`To: ${transaction.recipient_name}\n`);
  commands.push('--------------------------------\n');
  commands.push(`Amount: ${transaction.currency} ${transaction.amount}\n`);
  commands.push(`Rate: ${transaction.exchange_rate}\n`);
  commands.push(`Fee: $${transaction.fee}\n`);
  commands.push(`Total: ${transaction.currency} ${transaction.total_amount}\n`);
  commands.push('--------------------------------\n');
  commands.push(`Recipient Gets: ${transaction.destination_currency} ${transaction.destination_amount}\n`);
  commands.push(`Status: ${transaction.status.toUpperCase()}\n`);
  commands.push('--------------------------------\n');
  
  // Set alignment center
  commands.push(`${ESC}a1`);
  commands.push('Thank you!\n');
  
  // Cut paper
  commands.push(`${ESC}i`);
  
  return commands.join('');
}