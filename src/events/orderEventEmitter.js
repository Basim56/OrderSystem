import { fork } from "cluster";
import { EventEmitter } from "events";
class OrderEventEmitter extends EventEmitter {}
const orderEvents = new OrderEventEmitter();
orderEvents.on("order_created", async (orderData) => {
  console.log(`[EVENT] Order created: ${orderData}`);
  orderEvents.emit("notification:send", {
    orderId: orderData.id,
    type: "order_created",
    message: `Order #${orderData.id} created successfully`,
  });
});

orderEvents.on("order_updated", async (orderData) => {
  console.log(
    `[EVENT] Order updated: ${orderData.id} - Status: ${orderData.status}`,
  );
  orderEvents.emit("notification:send", {
    orderId: orderData.id,
    type: "order_updated",
    message: `Order #${orderData.id} status changed to ${orderData.status}`,
  });
});

orderEvents.on("order_completed", async (orderData) => {
  console.log(`[EVENT] Order completed: ${orderData.id}`);
  // Trigger heavy processing in background
  orderEvents.emit("processing:heavy", orderData);
});
orderEvents.on('notification_send',async(notificationData)=>{
    const {default:notificationService}=await import(`../services/notificationService.js`);
    await notificationService.sendNotification(notificationData)
})
orderEvents.on('processing:heavy',(orderData)=>{
    const workerPath=join(__dirname,'../workers/heavyProcessWorker.js');
    const worker=fork(workerPath);
    worker.send({type:'process_order',data:orderData});
    worker.on('message',(message)=>{
        console.log(`[WORKER] Result:`,message);
        worker.kill();
    });
    worker.on('error',(error)=>{
        console.error('[WORKER ERROR]:',error);
        worker.kill();
    })
})
export default orderEvents;