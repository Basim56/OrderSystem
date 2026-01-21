process.on('message', async (message) => {
  if (message.type === 'process_order') {
    const { data } = message;
    
    console.log(`[WORKER ${process.pid}] Processing order ${data.id}`);
    
    // Simulate heavy computation (CPU intensive task)
    let sum = 0;
    for (let i = 0; i < 1000000000; i++) {
      sum += i;
    }
    
    // Simulate analytics, ML processing, etc.
    const result = {
      orderId: data.id,
      processedAt: new Date().toISOString(),
      computationResult: sum,
      recommendation: 'Customer might be interested in similar products',
      processPid: process.pid
    };
    
    process.send({
      success: true,
      result
    });
  }
});

process.on('error', (error) => {
  console.error(`[WORKER ${process.pid}] Error:`, error);
  process.exit(1);
});