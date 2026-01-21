import { fork } from "child_process";

class ReportController {
  async generateReport(req, res, next) {
    try {
      const { reportType, startData, endData } = req.body;
      const jobId = `report_${Date.now()}`;

      res.json({
        success: true,
        message: "Report generated started",
        jobId,
        status: "processing",
      });
      const workerPath = join(__dirname, "../workers/reportWorker.js");
      const worker = fork(workerPath);
      worker.send({
        typ: "generate_report",
        jobId,
        data: { reportType, startData, endData },
      });
      worker.on("message", (message) => {
        console.log("[REPORT WORKER] Completed:", message);
        // Here you could save the report to file system or database
        // Or send notification when ready
        worker.kill();
      });

      worker.on("error", (error) => {
        console.error("[REPORT WORKER ERROR]", error);
        worker.kill();
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new ReportController();
